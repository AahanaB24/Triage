import openai
import base64
from pathlib import Path
import argparse
import json


class VLMSceneAnalyzer:
    def __init__(self, api_key, model="gpt-4o"):
        """
        Initialize VLM Scene Analyzer with OpenAI API
        
        Args:
            api_key: OpenAI API key
            model: Model to use (gpt-4o, gpt-4o-mini, gpt-4-turbo, etc.)
        """
        self.client = openai.OpenAI(api_key=api_key)
        self.model = model
    
    def encode_image(self, image_path):
        """
        Encode image to base64
        
        Args:
            image_path: Path to image file
            
        Returns:
            Base64 encoded image string
        """
        with open(image_path, "rb") as image_file:
            return base64.b64encode(image_file.read()).decode('utf-8')
    
    def analyze_scene(self, image_path, prompt=None, detail_level="auto"):
        """
        Analyze scene in image using VLM
        
        Args:
            image_path: Path to input image
            prompt: Custom prompt (optional, uses default if None)
            detail_level: "low", "high", or "auto" for image resolution
            
        Returns:
            Analysis text from VLM
        """
        # Default prompt for scene analysis
        if prompt is None:
            prompt = """Analyze this image in detail. Provide:
1. A description of the overall scene
2. Key objects and people present
3. Actions or events occurring
4. Environmental context (location, time of day, weather if visible)
5. Any notable details or concerns you observe

Be specific and thorough in your analysis."""
        
        # Encode image
        base64_image = self.encode_image(image_path)
        
        # Prepare messages
        messages = [
            {
                "role": "user",
                "content": [
                    {
                        "type": "text",
                        "text": prompt
                    },
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:image/jpeg;base64,{base64_image}",
                            "detail": detail_level
                        }
                    }
                ]
            }
        ]
        
        # Call API
        response = self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            max_tokens=1000
        )
        
        return response.choices[0].message.content
    
    def analyze_with_questions(self, image_path, questions):
        """
        Analyze image with specific questions
        
        Args:
            image_path: Path to input image
            questions: List of questions to ask about the image
            
        Returns:
            Analysis text addressing the questions
        """
        prompt = "Please answer the following questions about this image:\n\n"
        for i, q in enumerate(questions, 1):
            prompt += f"{i}. {q}\n"
        
        return self.analyze_scene(image_path, prompt)
    
    def detect_specific_objects(self, image_path, objects_to_find):
        """
        Check for presence of specific objects
        
        Args:
            image_path: Path to input image
            objects_to_find: List of objects to look for
            
        Returns:
            Analysis focused on specified objects
        """
        objects_str = ", ".join(objects_to_find)
        prompt = f"""Look for the following objects in this image: {objects_str}

For each object:
- State whether it is present (Yes/No)
- If present, describe its location and condition
- Note any relevant details

Be precise and factual."""
        
        return self.analyze_scene(image_path, prompt)
    
    def safety_analysis(self, image_path):
        """
        Analyze image for safety concerns
        
        Args:
            image_path: Path to input image
            
        Returns:
            Safety-focused analysis
        """
        prompt = """Analyze this image for safety and security concerns:

1. Identify any potential hazards or dangers
2. Note any safety equipment or lack thereof
3. Assess the overall safety of the situation
4. Suggest any safety improvements if applicable
5. Rate the overall safety level (Low Risk / Medium Risk / High Risk)

Be thorough and objective."""
        
        return self.analyze_scene(image_path, prompt)
    
    def reword_for_first_responders(self, analysis):
        """
        Reword analysis for first responders
        
        Args:
            analysis: Original scene analysis text
            
        Returns:
            Reworded analysis for first responders
        """
        messages = [
            {
                "role": "user",
                "content": [
                    {
                        "type": "text",
                        "text": f"Take this information: {analysis}. Pretend this information describes the user's current scenario and reword the information in a way that first responders not at the scene need to hear it. Be clear, concise, and prioritize critical details and objective details including number of people, what injuries are present, weapons, etc. Also provide potential suggestions for what can be done by bystanders and first responders. Include as many details as possible that is describing the scenes and put everything into one paragraph.",
                    },
                ]
            }
        ]
        
        # Call API
        response = self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            max_tokens=1000
        )
        
        return response.choices[0].message.content

    def reword_for_bystanders(self, analysis):
        """
        Reword analysis for first responders
        
        Args:
            analysis: Original scene analysis text
            
        Returns:
            Reworded analysis for first responders
        """
        messages = [
            {
                "role": "user",
                "content": [
                    {
                        "type": "text",
                        "text": f"Take this information: {analysis}. Pretend this information describes the user's current scenario and provide advice on what bystanders should do to help first responders. Word it as though you are speaking directly to the bystanders who are scared about their situation",
                    },
                ]
            }
        ]
        
        # Call API
        response = self.client.chat.completions.create(
            model=self.model,
            messages=messages,
            max_tokens=1000
        )
        
        return response.choices[0].message.content


def main():
    parser = argparse.ArgumentParser(
        description='Analyze images using Vision Language Model (VLM)',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Examples:
  # Basic scene analysis
  python vlm_analyzer.py image.jpg --api-key YOUR_KEY
  
  # Custom prompt
  python vlm_analyzer.py image.jpg --api-key YOUR_KEY --prompt "Describe the weather"
  
  # Safety analysis
  python vlm_analyzer.py image.jpg --api-key YOUR_KEY --mode safety
  
  # Look for specific objects
  python vlm_analyzer.py image.jpg --api-key YOUR_KEY --mode objects --objects "car,person,tree"
  
  # Answer specific questions
  python vlm_analyzer.py image.jpg --api-key YOUR_KEY --mode questions --questions "What time of day is it?" "How many people are visible?"
        """
    )
    
    parser.add_argument('--image', type=str, help='Path to input image file')
    parser.add_argument('--api-key', type=str, required=True,
                       help='OpenAI API key')
    parser.add_argument('--model', type=str, default='gpt-4o',
                       help='Model to use (default: gpt-4o). Options: gpt-4o, gpt-4o-mini, gpt-4-turbo')
    parser.add_argument('--prompt', type=str, default=None,
                       help='Custom analysis prompt')
    parser.add_argument('--mode', type=str, default='scene',
                       choices=['scene', 'safety', 'objects', 'questions'],
                       help='Analysis mode (default: scene)')
    parser.add_argument('--objects', type=str, default=None,
                       help='Comma-separated list of objects to find (for objects mode)')
    parser.add_argument('--questions', type=str, nargs='+',
                       help='Questions to ask about the image (for questions mode)')
    parser.add_argument('--detail', type=str, default='auto',
                       choices=['low', 'high', 'auto'],
                       help='Image detail level (default: auto)')
    parser.add_argument('--output', type=str, default=None,
                       help='Save analysis to text file')
    parser.add_argument('--json-output', type=str, default=None,
                       help='Save analysis as JSON')
    
    args = parser.parse_args()
    
    # Validate input image
    if not Path(args.image).exists():
        print(f"✗ Error: Image file '{args.image}' not found!")
        return
    
    # Initialize analyzer
    print(f"Initializing VLM analyzer with model: {args.model}")
    analyzer = VLMSceneAnalyzer(args.api_key, args.model)
    
    # Perform analysis based on mode
    print(f"\nAnalyzing image: {args.image}")
    print(f"Mode: {args.mode}")
    print("-" * 60)
    
    try:
        if args.mode == 'scene':
            analysis = analyzer.analyze_scene(args.image, args.prompt, args.detail)
            
            # Reword for first responders
            print("\nRewording for first responders...")
            final_message = analyzer.reword_for_first_responders(analysis)
            bystander_message = analyzer.reword_for_bystanders(analysis)
            
            # Display both versions
            print("\nORIGINAL ANALYSIS:")
            print("=" * 60)
            print(analysis)
            print("\n" + "=" * 60)
            print("\nFIRST RESPONDER FORMAT:")
            print("=" * 60)
            print(final_message)
            print("=" * 60)
            print(bystander_message)
            
            # Use final_message as the main analysis for saving
            analysis = final_message
        
        elif args.mode == 'safety':
            analysis = analyzer.safety_analysis(args.image)
        
        elif args.mode == 'objects':
            if not args.objects:
                print("✗ Error: --objects required for objects mode")
                return
            objects_list = [obj.strip() for obj in args.objects.split(',')]
            analysis = analyzer.detect_specific_objects(args.image, objects_list)
        
        elif args.mode == 'questions':
            if not args.questions:
                print("✗ Error: --questions required for questions mode")
                return
            analysis = analyzer.analyze_with_questions(args.image, args.questions)
        
        # Display analysis
        print("\nANALYSIS RESULT:")
        print("=" * 60)
        print(analysis)
        print("=" * 60)
        
        # Save to text file if requested
        if args.output:
            with open(args.output, 'w') as f:
                f.write(analysis)
            print(f"\n✓ Analysis saved to: {args.output}")
        
        # Save as JSON if requested
        if args.json_output:
            result = {
                "image": args.image,
                "model": args.model,
                "mode": args.mode,
                "analysis": analysis
            }
            with open(args.json_output, 'w') as f:
                json.dump(result, f, indent=2)
            print(f"✓ JSON saved to: {args.json_output}")
    
    except openai.AuthenticationError:
        print("✗ Authentication Error: Invalid API key")
        print("Get your API key at: https://platform.openai.com/api-keys")
    except openai.RateLimitError:
        print("✗ Rate Limit Error: Too many requests or insufficient quota")
    except openai.APIError as e:
        print(f"✗ API Error: {e}")
    except Exception as e:
        print(f"✗ Error: {e}")


if __name__ == "__main__":
    main()