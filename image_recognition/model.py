import tensorflow as tf
from tensorflow.keras.applications.mobilenet_v2 import MobileNetV2, decode_predictions
import numpy as np
from PIL import Image
import cv2

class ImageClassifier:
    def __init__(self):
        # Load pre-trained MobileNetV2 model
        self.model = MobileNetV2(weights='imagenet')
        print("✅ Model loaded successfully!")
    
    def preprocess_image(self, image_path):
        """Preprocess image for MobileNetV2"""
        # Load and resize image
        img = Image.open(image_path)
        img = img.resize((224, 224))
        
        # Convert to array and normalize
        img_array = np.array(img)
        img_array = np.expand_dims(img_array, axis=0)
        img_array = tf.keras.applications.mobilenet_v2.preprocess_input(img_array)
        
        return img_array
    
    def predict(self, image_path):
        """Make prediction and return top 3 results"""
        try:
            # Preprocess image
            processed_img = self.preprocess_image(image_path)
            
            # Make prediction
            predictions = self.model.predict(processed_img)
            decoded = decode_predictions(predictions, top=3)[0]
            
            # Format results
            results = []
            for i, (imagenet_id, label, score) in enumerate(decoded):
                results.append({
                    'rank': i+1,
                    'label': label.title(),
                    'confidence': float(score * 100),
                    'imagenet_id': imagenet_id
                })
            
            return results
        
        except Exception as e:
            return [{'error': str(e)}]

# Global model instance
classifier = ImageClassifier()