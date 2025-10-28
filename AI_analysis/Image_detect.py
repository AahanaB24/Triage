import cv2
import numpy as np
from pathlib import Path

class ObjectDetector:
    def __init__(self, confidence_threshold=0.5, nms_threshold=0.4):
        """
        Initialize object detector with YOLOv3
        
        Args:
            confidence_threshold: Minimum confidence for detection
            nms_threshold: Non-maximum suppression threshold
        """
        self.conf_thresh = confidence_threshold
        self.nms_thresh = nms_threshold
        
        # Load COCO class labels
        self.classes = self._load_coco_names()
        
        # Generate random colors for each class
        np.random.seed(42)
        self.colors = np.random.randint(0, 255, size=(len(self.classes), 3), dtype='uint8')
        
    def _load_coco_names(self):
        """Load COCO dataset class names"""
        # Common COCO classes
        return [
            'person', 'bicycle', 'car', 'motorcycle', 'airplane', 'bus', 'train', 'truck',
            'boat', 'traffic light', 'fire hydrant', 'stop sign', 'parking meter', 'bench',
            'bird', 'cat', 'dog', 'horse', 'sheep', 'cow', 'elephant', 'bear', 'zebra',
            'giraffe', 'backpack', 'umbrella', 'handbag', 'tie', 'suitcase', 'frisbee',
            'skis', 'snowboard', 'sports ball', 'kite', 'baseball bat', 'baseball glove',
            'skateboard', 'surfboard', 'tennis racket', 'bottle', 'wine glass', 'cup',
            'fork', 'knife', 'spoon', 'bowl', 'banana', 'apple', 'sandwich', 'orange',
            'broccoli', 'carrot', 'hot dog', 'pizza', 'donut', 'cake', 'chair', 'couch',
            'potted plant', 'bed', 'dining table', 'toilet', 'tv', 'laptop', 'mouse',
            'remote', 'keyboard', 'cell phone', 'microwave', 'oven', 'toaster', 'sink',
            'refrigerator', 'book', 'clock', 'vase', 'scissors', 'teddy bear', 'hair drier',
            'toothbrush'
        ]
    
    def load_yolo_model(self, weights_path, config_path):
        """
        Load YOLO model from weights and config files
        
        Args:
            weights_path: Path to YOLOv3 weights file
            config_path: Path to YOLOv3 config file
        """
        self.net = cv2.dnn.readNetFromDarknet(config_path, weights_path)
        self.net.setPreferableBackend(cv2.dnn.DNN_BACKEND_OPENCV)
        self.net.setPreferableTarget(cv2.dnn.DNN_TARGET_CPU)
        
        # Get output layer names
        layer_names = self.net.getLayerNames()
        self.output_layers = [layer_names[i - 1] for i in self.net.getUnconnectedOutLayers()]
    
    def detect_objects(self, image):
        """
        Detect objects in an image
        
        Args:
            image: Input image (numpy array)
            
        Returns:
            boxes: List of bounding boxes [x, y, w, h]
            confidences: List of confidence scores
            class_ids: List of detected class IDs
        """
        height, width = image.shape[:2]
        
        # Create blob from image
        blob = cv2.dnn.blobFromImage(image, 1/255.0, (416, 416), swapRB=True, crop=False)
        
        # Forward pass
        self.net.setInput(blob)
        outputs = self.net.forward(self.output_layers)
        
        # Process detections
        boxes = []
        confidences = []
        class_ids = []
        
        for output in outputs:
            for detection in output:
                scores = detection[5:]
                class_id = np.argmax(scores)
                confidence = scores[class_id]
                
                if confidence > self.conf_thresh:
                    # Scale bounding box coordinates back to image size
                    center_x = int(detection[0] * width)
                    center_y = int(detection[1] * height)
                    w = int(detection[2] * width)
                    h = int(detection[3] * height)
                    
                    # Calculate top-left corner
                    x = int(center_x - w / 2)
                    y = int(center_y - h / 2)
                    
                    boxes.append([x, y, w, h])
                    confidences.append(float(confidence))
                    class_ids.append(class_id)
        
        # Apply non-maximum suppression
        indices = cv2.dnn.NMSBoxes(boxes, confidences, self.conf_thresh, self.nms_thresh)
        
        final_boxes = []
        final_confidences = []
        final_class_ids = []
        
        if len(indices) > 0:
            for i in indices.flatten():
                final_boxes.append(boxes[i])
                final_confidences.append(confidences[i])
                final_class_ids.append(class_ids[i])
        
        return final_boxes, final_confidences, final_class_ids
    
    def draw_detections(self, image, boxes, confidences, class_ids):
        """
        Draw bounding boxes and labels on image
        
        Args:
            image: Input image
            boxes: List of bounding boxes
            confidences: List of confidence scores
            class_ids: List of class IDs
            
        Returns:
            Image with drawn detections
        """
        img = image.copy()
        
        for box, conf, class_id in zip(boxes, confidences, class_ids):
            x, y, w, h = box
            
            # Get color for this class
            color = [int(c) for c in self.colors[class_id]]
            
            # Draw bounding box
            cv2.rectangle(img, (x, y), (x + w, y + h), color, 2)
            
            # Prepare label
            label = f"{self.classes[class_id]}: {conf:.2f}"
            
            # Calculate text size for background
            (text_width, text_height), baseline = cv2.getTextSize(
                label, cv2.FONT_HERSHEY_SIMPLEX, 0.5, 1
            )
            
            # Draw label background
            cv2.rectangle(img, (x, y - text_height - 10), 
                         (x + text_width, y), color, -1)
            
            # Draw label text
            cv2.putText(img, label, (x, y - 5), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)
        
        return img


# Example usage
def main():
    import argparse
    
    # Set up argument parser
    parser = argparse.ArgumentParser(description='Single-Image Object Detection using YOLOv3')
    parser.add_argument('--image', type=str, help='Path to input image file')
    parser.add_argument('--weights', type=str, default='yolov3.weights',
                       help='Path to YOLOv3 weights file (default: yolov3.weights)')
    parser.add_argument('--config', type=str, default='yolov3.cfg',
                       help='Path to YOLOv3 config file (default: yolov3.cfg)')
    parser.add_argument('--output', type=str, default='output_detection.jpg',
                       help='Path to save output image (default: output_detection.jpg)')
    parser.add_argument('--confidence', type=float, default=0.5,
                       help='Minimum confidence threshold (default: 0.5)')
    parser.add_argument('--nms', type=float, default=0.4,
                       help='Non-maximum suppression threshold (default: 0.4)')
    
    args = parser.parse_args()
    
    # Validate input image exists
    if not Path(args.image).exists():
        print(f"Error: Image file '{args.image}' not found!")
        return
    
    # Initialize detector
    detector = ObjectDetector(confidence_threshold=args.confidence, nms_threshold=args.nms)
    
    # Load YOLO model
    try:
        detector.load_yolo_model(args.weights, args.config)
        print("✓ Model loaded successfully!")
    except Exception as e:
        print(f"✗ Error loading model: {e}")
        print("\nPlease download YOLOv3 weights and config files:")
        print("  wget https://pjreddie.com/media/files/yolov3.weights")
        print("  wget https://raw.githubusercontent.com/pjreddie/darknet/master/cfg/yolov3.cfg")
        return
    
    # Load single image
    print(f"\nLoading image: {args.image}")
    image = cv2.imread(args.image)
    
    if image is None:
        print(f"✗ Error: Could not load image '{args.image}'")
        print("  Supported formats: jpg, jpeg, png, bmp, tiff")
        return
    
    print(f"  Image size: {image.shape[1]}x{image.shape[0]}")
    
    # Detect objects in single image
    print("\nDetecting objects...")
    boxes, confidences, class_ids = detector.detect_objects(image)
    
    # Display results
    print(f"\n✓ Found {len(boxes)} object(s):")
    if len(boxes) > 0:
        for i, (box, conf, class_id) in enumerate(zip(boxes, confidences, class_ids), 1):
            x, y, w, h = box
            print(f"  {i}. {detector.classes[class_id]}: {conf:.2%} confidence")
            print(f"     Location: x={x}, y={y}, width={w}, height={h}")
    else:
        print("  No objects detected. Try lowering the confidence threshold.")
    
    # Draw detections on image
    result = detector.draw_detections(image, boxes, confidences, class_ids)
    
    # Save result
    cv2.imwrite(args.output, result)
    print(f"\n✓ Result saved to: {args.output}")


if __name__ == "__main__":
    main()