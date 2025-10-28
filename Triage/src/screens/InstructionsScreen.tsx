import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  StyleSheet,
  Linking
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

// Use NativeStackScreenProps instead of NavigationProp and RouteProp
type InstructionsScreenProps = NativeStackScreenProps<RootStackParamList, 'Instructions'>;

// Remove React.FC and type props directly in the function signature
const InstructionsScreen = ({ navigation, route }: InstructionsScreenProps) => {
  // Loading state to simulate AI analysis processing
  const [isLoading, setIsLoading] = useState(true);
  const { imageUri } = route.params;

  useEffect(() => {
    // Simulate AI analysis time (1.5 seconds)
    setTimeout(() => setIsLoading(false), 1500);
  }, []);

  // AI-generated instructions based on the emergency situation
  const instructions = [
    {
      icon: 'alert-circle',
      title: 'Emergency Detected',
      description: 'Medical emergency requiring immediate attention',
      priority: 'high'
    },
    {
      icon: 'shield-checkmark',
      title: 'First Responders Notified',
      description: 'EMS dispatched to your location. ETA: 8 minutes',
      priority: 'normal'
    },
    {
      icon: 'medical',
      title: 'What to Do Now',
      description: 'Keep the person still and comfortable. Do not move them unless there is immediate danger.',
      priority: 'normal'
    },
    {
      icon: 'heart',
      title: 'Monitor Vital Signs',
      description: 'Check if the person is breathing. If not, begin CPR if trained.',
      priority: 'high'
    }
  ];

  // Show loading screen while AI analyzes the emergency photo
  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#DC2626" />
        <Text style={styles.loadingText}>Analyzing situation...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* Header with emergency status and close button */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>
                Emergency Analysis
              </Text>
              <Text style={styles.headerSubtitle}>
                AI-Powered Guidance
              </Text>
            </View>
            {/* Close button to return to home screen */}
            <TouchableOpacity
              onPress={() => navigation.navigate('Home')}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Display the captured emergency photo */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: imageUri }}
            style={styles.capturedImage}
            resizeMode="cover"
          />
        </View>

        {/* AI-generated instructions section */}
        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionsTitle}>Instructions</Text>
          
          {/* Map through each instruction and render as a card */}
          {instructions.map((instruction, index) => (
            <View
              key={index}
              style={[
                styles.instructionCard,
                // High priority items get red border for emphasis
                instruction.priority === 'high' && styles.instructionCardHighPriority
              ]}
            >
              <View style={styles.instructionContent}>
                {/* Icon with color-coded background based on priority */}
                <View
                  style={[
                    styles.instructionIconContainer,
                    instruction.priority === 'high'
                      ? styles.iconContainerHigh
                      : styles.iconContainerNormal
                  ]}
                >
                  <Ionicons
                    name={instruction.icon as any}
                    size={24}
                    color={instruction.priority === 'high' ? '#DC2626' : '#2563EB'}
                  />
                </View>
                {/* Instruction title and description */}
                <View style={styles.instructionTextContainer}>
                  <Text style={styles.instructionTitle}>
                    {instruction.title}
                  </Text>
                  <Text style={styles.instructionDescription}>
                    {instruction.description}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Action buttons for emergency response */}
        <View style={styles.actionButtonsContainer}>
          {/* Primary action: Call 911 */}
          <TouchableOpacity 
            style={styles.call911Button}
            onPress={() => Linking.openURL('tel:911')}
          >
            <Text style={styles.call911ButtonText}>
              Call 911 Now
            </Text>
          </TouchableOpacity>
          
          {/* Secondary action: Share location with emergency contacts */}
          <TouchableOpacity style={styles.shareLocationButton}>
            <Text style={styles.shareLocationButtonText}>
              Share Location
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  // Main container
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  // Loading screen styles
  loadingContainer: {
    flex: 1,
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#4B5563', // gray-600
    marginTop: 16,
    fontSize: 18,
  },
  // Header section (red background)
  header: {
    backgroundColor: '#DC2626', // red-600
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
    color: 'rgba(255, 255, 255, 0.9)', // white with 90% opacity
    fontSize: 14,
    marginTop: 4,
  },
  closeButton: {
    backgroundColor: '#B91C1C', // red-700 (darker red)
    borderRadius: 25,
    padding: 8,
  },
  // Captured image section
  imageContainer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  capturedImage: {
    width: '100%',
    height: 192, // h-48 equivalent
    borderRadius: 16,
  },
  // Instructions list section
  instructionsContainer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  instructionsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  // Individual instruction card
  instructionCard: {
    backgroundColor: '#F9FAFB', // gray-50
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  // High priority instruction gets red border for visibility
  instructionCardHighPriority: {
    borderWidth: 2,
    borderColor: '#EF4444', // red-500
  },
  instructionContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  instructionIconContainer: {
    borderRadius: 25,
    padding: 12,
    marginRight: 12,
  },
  // Red background for high priority icons
  iconContainerHigh: {
    backgroundColor: '#FEE2E2', // red-100
  },
  // Blue background for normal priority icons
  iconContainerNormal: {
    backgroundColor: '#DBEAFE', // blue-100
  },
  instructionTextContainer: {
    flex: 1,
  },
  instructionTitle: {
    fontWeight: 'bold',
    fontSize: 18,
    color: '#111827', // gray-900
    marginBottom: 4,
  },
  instructionDescription: {
    color: '#374151', // gray-700
    fontSize: 16,
    lineHeight: 24,
  },
  // Action buttons section at bottom
  actionButtonsContainer: {
    paddingHorizontal: 24,
    paddingBottom: 32,
    gap: 12,
  },
  // Primary CTA button (red for emergency)
  call911Button: {
    backgroundColor: '#DC2626', // red-600
    borderRadius: 16,
    paddingVertical: 16,
  },
  call911ButtonText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 18,
  },
  // Secondary button (gray)
  shareLocationButton: {
    backgroundColor: '#E5E7EB', // gray-200
    borderRadius: 16,
    paddingVertical: 16,
  },
  shareLocationButtonText: {
    color: '#111827', // gray-900
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 18,
  },
});

export default InstructionsScreen;