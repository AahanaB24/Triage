import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Linking,
  StyleSheet
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NavigationProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

interface CameraScreenProps {
  navigation: NavigationProp<any>;
}

const CameraScreen: React.FC<CameraScreenProps> = ({ navigation }) => {
  const [facing, setFacing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.permissionContainer}>
        <Ionicons name="camera-outline" size={80} color="white" />
        <Text style={styles.permissionTitle}>
          Camera Permission Required
        </Text>
        <Text style={styles.permissionText}>
          We need camera access to help you report emergencies
        </Text>
        <TouchableOpacity
          onPress={requestPermission}
          style={styles.permissionButton}
        >
          <Text style={styles.permissionButtonText}>
            Grant Permission
          </Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const takePicture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();
      if (photo) {
        setCapturedImage(photo.uri);
      }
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
      <SafeAreaView style={styles.previewContainer}>
        <Image 
          source={{ uri: capturedImage }} 
          style={styles.previewImage} 
          resizeMode="contain" 
        />
        
        <View style={styles.closeButtonContainer}>
          <TouchableOpacity
            onPress={() => setCapturedImage(null)}
            style={styles.closeButton}
          >
            <Ionicons name="close" size={24} color="black" />
          </TouchableOpacity>
        </View>

        <View style={styles.previewBottomContainer}>
          <Text style={styles.previewTitle}>
            Submit this photo?
          </Text>
          <Text style={styles.previewSubtitle}>
            AI will analyze the situation and provide guidance
          </Text>
          
          {isAnalyzing ? (
            <View style={styles.analyzingContainer}>
              <ActivityIndicator size="large" color="white" />
              <Text style={styles.analyzingText}>Analyzing emergency...</Text>
            </View>
          ) : (
            <View style={styles.buttonRow}>
              <TouchableOpacity
                onPress={() => setCapturedImage(null)}
                style={styles.retakeButton}
              >
                <Text style={styles.retakeButtonText}>
                  Retake
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={analyzeImage}
                style={styles.analyzeButton}
              >
                <Text style={styles.analyzeButtonText}>
                  Analyze
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <CameraView 
        ref={cameraRef}
        style={styles.camera}
        facing={facing}
      >
        <View style={styles.cameraContent}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.headerButton}
            >
              <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>
            
            <View style={styles.emergencyBadge}>
              <Text style={styles.emergencyText}>
                EMERGENCY MODE
              </Text>
            </View>

            <TouchableOpacity
              onPress={toggleCameraFacing}
              style={styles.headerButton}
            >
              <Ionicons name="camera-reverse" size={24} color="white" />
            </TouchableOpacity>
          </View>

          {/* Instructions */}
          <View style={styles.instructionsContainer}>
            <View style={styles.instructionsBox}>
              <Text style={styles.instructionsTitle}>
                Capture the Emergency
              </Text>
              <Text style={styles.instructionsText}>
                Frame the situation clearly in the camera
              </Text>
            </View>
          </View>

          {/* Bottom Controls */}
          <View style={styles.bottomControls}>
            <View style={styles.controlsRow}>
              <TouchableOpacity
                onPress={pickImage}
                style={styles.galleryButton}
              >
                <Ionicons name="images" size={32} color="white" />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={takePicture}
                style={styles.captureButtonOuter}
              >
                <View style={styles.captureButtonInner} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => Linking.openURL('tel:911')}
                style={styles.callButton}
              >
                <Ionicons name="call" size={32} color="white" />
              </TouchableOpacity>
            </View>
            
            <Text style={styles.helpText}>
              Tap to capture • Press call for immediate 911
            </Text>
          </View>
        </View>
      </CameraView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  cameraContent: {
    flex: 1,
  },
  // Permission screen styles
  permissionContainer: {
    flex: 1,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  permissionTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 24,
    textAlign: 'center',
  },
  permissionText: {
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 32,
  },
  permissionButton: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
  },
  permissionButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 18,
  },
  // Header styles
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  headerButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 25,
    padding: 12,
  },
  emergencyBadge: {
    backgroundColor: '#DC2626',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  emergencyText: {
    color: 'white',
    fontWeight: 'bold',
  },
  // Instructions styles
  instructionsContainer: {
    position: 'absolute',
    top: '33%',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  instructionsBox: {
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 16,
    padding: 24,
    maxWidth: 400,
  },
  instructionsTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  instructionsText: {
    color: '#D1D5DB',
    textAlign: 'center',
  },
  // Bottom controls styles
  bottomControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  galleryButton: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 16,
    padding: 16,
  },
  captureButtonOuter: {
    backgroundColor: 'white',
    borderRadius: 40,
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#D1D5DB',
  },
  captureButtonInner: {
    backgroundColor: 'white',
    borderRadius: 32,
    width: 64,
    height: 64,
  },
  callButton: {
    backgroundColor: '#DC2626',
    borderRadius: 16,
    padding: 16,
  },
  helpText: {
    color: 'white',
    textAlign: 'center',
    fontSize: 12,
  },
  // Preview styles
  previewContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  previewImage: {
    flex: 1,
  },
  closeButtonContainer: {
    position: 'absolute',
    top: 16,
    left: 16,
  },
  closeButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 25,
    padding: 12,
  },
  previewBottomContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    padding: 24,
  },
  previewTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  previewSubtitle: {
    color: '#D1D5DB',
    marginBottom: 24,
  },
  analyzingContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  analyzingText: {
    color: 'white',
    marginTop: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  retakeButton: {
    flex: 1,
    backgroundColor: '#E5E7EB',
    borderRadius: 12,
    paddingVertical: 16,
  },
  retakeButtonText: {
    color: '#111827',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 18,
  },
  analyzeButton: {
    flex: 1,
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 16,
  },
  analyzeButtonText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 18,
  },
});

export default CameraScreen;