from flask import Flask, request, jsonify
from flask_cors import CORS
import base64
from vlm_analyzer import VLMSceneAnalyzer
import os

app = Flask(__name__)
CORS(app)

# Initialize analyzer
API_KEY = os.environ.get('OPENAI_API_KEY')
analyzer = VLMSceneAnalyzer(API_KEY, model="gpt-4o")

@app.route('/analyze', methods=['POST'])
def analyze_image():
    try:
        data = request.json
        image_base64 = data.get('image')
        
        # Decode base64 image and save temporarily
        image_data = base64.b64decode(image_base64.split(',')[1])
        temp_path = '/tmp/temp_image.jpg'
        with open(temp_path, 'wb') as f:
            f.write(image_data)
        
        # Analyze
        analysis = analyzer.analyze_scene(temp_path)
        first_responder_msg = analyzer.reword_for_first_responders(analysis)
        bystander_msg = analyzer.reword_for_bystanders(analysis)
        
        # Clean up
        os.remove(temp_path)
        
        return jsonify({
            'success': True,
            'original': analysis,
            'firstResponder': first_responder_msg,
            'bystander': bystander_msg
        })
    
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=8000, debug=True)