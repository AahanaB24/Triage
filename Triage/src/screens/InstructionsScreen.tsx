import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  StyleSheet,
  Linking,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

// Define the navigation structure for the entire app
type RootStackParamList = {
  Home: undefined;
  Camera: undefined;
  Instructions: { imageUri: string };
};

type InstructionsScreenProps = NativeStackScreenProps<RootStackParamList, 'Instructions'>;

interface AnalysisResult {
  original: string;
  firstResponder: string;
  bystander: string;
}

const InstructionsScreen = ({ navigation, route }: InstructionsScreenProps) => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const { imageUri } = route.params;

  // IMPORTANT: Replace with your actual backend URL
  // For local testing: 'http://YOUR_COMPUTER_IP:5000/analyze'
  // For production: 'https://your-domain.com/api/analyze'
  const BACKEND_URL = 'http://192.168.1.214:8000/analyze';

  useEffect(() => {
    analyzeEmergency();
  }, []);

  const analyzeEmergency = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Convert image to base64
      // Fetch the image and convert to base64 manually
      // Fetch the image and convert to base64 manually
      const imageResponse = await fetch(imageUri);  // Changed variable name
      const blob = await imageResponse.blob();      // Changed variable name
      const base64 = await new Promise<string>((resolve, reject) => {  // Added type
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64data = reader.result as string;
          resolve(base64data.split(',')[1]); // Remove data:image/jpeg;base64, prefix
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });


      // Send to backend for VLM analysis
      const response = await fetch(BACKEND_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: `data:image/jpeg;base64,${base64}`
        }),
        // Add timeout for better UX
        signal: AbortSignal.timeout(30000), // 30 second timeout
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setAnalysis({
          original: data.original,
          firstResponder: data.firstResponder,
          bystander: data.bystander
        });
      } else {
        throw new Error(data.error || 'Analysis failed');
      }
    } catch (err: any) {
      console.error('Analysis error:', err);
      
      if (err.name === 'AbortError') {
        setError('Analysis timed out. Please try again.');
      } else if (err.message.includes('Network request failed')) {
        setError('Cannot reach analysis server. Check your connection.');
      } else {
        setError(err.message || 'Failed to analyze image');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleCall911 = () => {
    Alert.alert(
      'Call 911',
      'This will dial emergency services immediately.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Call', onPress: () => Linking.openURL('tel:911') }
      ]
    );
  };

  const handleShareAnalysis = () => {
    if (!analysis) return;
    
    // You can implement SMS sharing or other sharing methods
    Alert.alert(
      'Share Analysis',
      'Share emergency details with:\n\n• Emergency Services\n• Emergency Contacts\n• Text Message',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Send via SMS', 
          onPress: () => {
            const smsBody = encodeURIComponent(
              `EMERGENCY ALERT\n\n${analysis.firstResponder}\n\nLocation: [Your Location]`
            );
            Linking.openURL(`sms:911&body=${smsBody}`);
          }
        }
      ]
    );
  };

  // Loading screen
  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#DC2626" />
        <Text style={styles.loadingText}>Analyzing emergency situation...</Text>
        <Text style={styles.loadingSubtext}>AI is processing the image</Text>
      </SafeAreaView>
    );
  }

  // Error screen
  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle" size={64} color="#DC2626" />
          <Text style={styles.errorTitle}>Analysis Failed</Text>
          <Text style={styles.errorText}>{error}</Text>
          
          <TouchableOpacity
            style={styles.retryButton}
            onPress={analyzeEmergency}
          >
            <Text style={styles.retryButtonText}>Retry Analysis</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Take New Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.call911Button}
            onPress={handleCall911}
          >
            <Ionicons name="call" size={20} color="white" />
            <Text style={styles.call911ButtonText}>Call 911 Anyway</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Success screen with analysis
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>Emergency Analysis</Text>
              <Text style={styles.headerSubtitle}>AI-Powered Guidance</Text>
            </View>
            <TouchableOpacity
              onPress={() => navigation.navigate('Home')}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Captured Image */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: imageUri }}
            style={styles.capturedImage}
            resizeMode="cover"
          />
        </View>

        {/* What You Should Do Section (Bystander Instructions) */}
        {analysis?.bystander && (
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionIconContainer}>
                <Ionicons name="people" size={24} color="#2563EB" />
              </View>
              <Text style={styles.sectionTitle}>What You Should Do Now</Text>
            </View>
            <View style={styles.sectionCard}>
              <Text style={styles.sectionText}>{analysis.bystander}</Text>
            </View>
          </View>
        )}

        {/* First Responder Information Section */}
        {analysis?.firstResponder && (
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <View style={[styles.sectionIconContainer, styles.sectionIconHigh]}>
                <Ionicons name="medical" size={24} color="#DC2626" />
              </View>
              <Text style={styles.sectionTitle}>
                Information for First Responders
              </Text>
            </View>
            <View style={[styles.sectionCard, styles.sectionCardHigh]}>
              <Text style={styles.sectionText}>{analysis.firstResponder}</Text>
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.actionButtonsContainer}>
          <TouchableOpacity 
            style={styles.call911Button}
            onPress={handleCall911}
          >
            <Ionicons name="call" size={20} color="white" />
            <Text style={styles.call911ButtonText}>Call 911 Now</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.shareLocationButton}
            onPress={handleShareAnalysis}
          >
            <Ionicons name="share-outline" size={20} color="#111827" />
            <Text style={styles.shareLocationButtonText}>
              Share Analysis
            </Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  // Loading screen
  loadingContainer: {
    flex: 1,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  loadingText: {
    color: '#111827',
    marginTop: 16,
    fontSize: 20,
    fontWeight: 'bold',
  },
  loadingSubtext: {
    color: '#6B7280',
    marginTop: 8,
    fontSize: 16,
  },
  // Error screen
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  retryButton: {
    backgroundColor: '#2563EB',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    marginBottom: 12,
    width: '100%',
  },
  retryButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'center',
  },
  backButton: {
    paddingVertical: 12,
    marginBottom: 24,
  },
  backButtonText: {
    color: '#6B7280',
    fontSize: 16,
  },
  // Header
  header: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    marginTop: 4,
  },
  closeButton: {
    backgroundColor: '#B91C1C',
    borderRadius: 25,
    padding: 8,
  },
  // Image
  imageContainer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  capturedImage: {
    width: '100%',
    height: 192,
    borderRadius: 16,
  },
  // Section containers
  sectionContainer: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionIconContainer: {
    backgroundColor: '#DBEAFE',
    borderRadius: 12,
    padding: 10,
    marginRight: 12,
  },
  sectionIconHigh: {
    backgroundColor: '#FEE2E2',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    flex: 1,
  },
  sectionCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  sectionCardHigh: {
    borderColor: '#FCA5A5',
    borderWidth: 2,
  },
  sectionText: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
  },
  // Action buttons
  actionButtonsContainer: {
    paddingHorizontal: 24,
    gap: 12,
  },
  call911Button: {
    backgroundColor: '#DC2626',
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  call911ButtonText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 18,
  },
  shareLocationButton: {
    backgroundColor: '#E5E7EB',
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  shareLocationButtonText: {
    color: '#111827',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 18,
  },
});

export default InstructionsScreen;