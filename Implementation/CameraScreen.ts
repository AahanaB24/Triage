import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NavigationProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

interface CameraScreenProps {
  navigation: NavigationProp;
}

const CameraScreen: React.FC = ({ navigation }) => {
  const [facing, setFacing] = useState('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [capturedImage, setCapturedImage] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const cameraRef = useRef(null);

  if (!permission) {
    return ;
  }

  if (!permission.granted) {
    return (
      
        
        
          Camera Permission Required
        
        
          We need camera access to help you report emergencies
        
        
          Grant Permission
        
      
    );
  }

  const takePicture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();
      setCapturedImage(photo.uri);
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setCapturedImage(result.assets[0].uri);
    }
  };

  const analyzeImage = async () => {
    setIsAnalyzing(true);
    
    // Simulate AI analysis
    setTimeout(() => {
      setIsAnalyzing(false);
      navigation.navigate('Instructions', { imageUri: capturedImage });
    }, 2000);
  };

  const toggleCameraFacing = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  };

  if (capturedImage) {
    return (
      
        
        
        
          <TouchableOpacity
            onPress={() => setCapturedImage(null)}
            className="bg-white/90 rounded-full p-3"
          >
            
          
        

        
          
            Submit this photo?
          
          
            AI will analyze the situation and provide guidance
          
          
          {isAnalyzing ? (
            
              
              Analyzing emergency...
            
          ) : (
            
              <TouchableOpacity
                onPress={() => setCapturedImage(null)}
                className="flex-1 bg-gray-200 rounded-xl py-4"
              >
                
                  Retake
                
              
              
                
                  Analyze
                
              
            
          )}
        
      
    );
  }

  return (
    
      
        
          {/* Header */}
          
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              className="bg-black/50 rounded-full p-3"
            >
              
            
            
            
              EMERGENCY MODE
            

            
              
            
          

          {/* Instructions */}
          
            
              
                Capture the Emergency
              
              
                Frame the situation clearly in the camera
              
            
          

          {/* Bottom Controls */}
          
            
              
                
              

              
                
              

              <TouchableOpacity
                onPress={() => Linking.openURL('tel:911')}
                className="bg-red-600 rounded-2xl p-4"
              >
                
              
            
            
            
              Tap to capture • Press call for immediate 911
            
          
        
      
    
  );
};

export default CameraScreen;