import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Linking,
  Alert,
  StyleSheet
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NavigationProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

interface HomeScreenProps {
  navigation: NavigationProp<any>;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  // Handler for 911 emergency call with confirmation dialog
  const handleCall911 = () => {
    Alert.alert(
      'Call 911',
      'This will dial emergency services',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Call', 
          onPress: () => Linking.openURL('tel:911'),
          style: 'destructive'
        }
      ]
    );
  };

  // Steps to show users how the emergency response system works
  const steps = [
    {
      number: 1,
      title: 'Take a photo',
      description: 'of the emergency situation'
    },
    {
      number: 2,
      title: 'AI analyzes',
      description: 'the situation and alerts first responders'
    },
    {
      number: 3,
      title: 'Get instant instructions',
      description: 'on what to do while help is on the way'
    }
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        {/* Header section with app title and icon */}
        <View style={styles.headerContainer}>
          <View style={styles.headerContent}>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerTitle}>
                Emergency Response
              </Text>
              <Text style={styles.headerSubtitle}>
                Ready to help 24/7
              </Text>
            </View>
            <View style={styles.headerIconContainer}>
              <Ionicons name="medical" size={28} color="#DC2626" />
            </View>
          </View>
        </View>

        <View style={styles.contentContainer}>
          {/* 911 Emergency call button - prominently displayed in red */}
          <TouchableOpacity
            onPress={handleCall911}
            style={styles.emergencyCallButton}
          >
            <Ionicons name="call" size={32} color="white" />
            <View style={styles.emergencyCallTextContainer}>
              <Text style={styles.emergencyCallTitle}>
                Life-threatening emergency?
              </Text>
              <Text style={styles.emergencyCallSubtitle}>
                Call 911 immediately
              </Text>
            </View>
          </TouchableOpacity>

          {/* Main feature: Report Emergency with photo capture */}
          <View style={styles.reportEmergencyContainer}>
            <View style={styles.reportEmergencyContent}>
              {/* Camera icon with semi-transparent background */}
              <View style={styles.cameraIconContainer}>
                <Ionicons name="camera" size={48} color="white" />
              </View>
              <Text style={styles.reportEmergencyTitle}>
                Report Emergency
              </Text>
              <Text style={styles.reportEmergencySubtitle}>
                Take a photo and get instant AI-powered guidance
              </Text>
            </View>

            {/* Button to navigate to camera screen */}
            <TouchableOpacity
              onPress={() => navigation.navigate('Camera')}
              style={styles.startReportButton}
            >
              <Text style={styles.startReportButtonText}>
                Start Emergency Report
              </Text>
            </TouchableOpacity>
          </View>

          {/* How It Works section - explains the 3-step process */}
          <View style={styles.howItWorksContainer}>
            <Text style={styles.howItWorksTitle}>
              How It Works
            </Text>
            {steps.map((step, index) => (
              <View
                key={step.number}
                style={[
                  styles.stepContainer,
                  index !== steps.length - 1 && styles.stepMarginBottom
                ]}
              >
                {/* Numbered circle for each step */}
                <View style={styles.stepNumberContainer}>
                  <Text style={styles.stepNumber}>
                    {step.number}
                  </Text>
                </View>
                {/* Step title and description */}
                <View style={styles.stepTextContainer}>
                  <Text style={styles.stepTitle}>
                    {step.title}{' '}
                    <Text style={styles.stepDescription}>
                      {step.description}
                    </Text>
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Help button - floating at bottom right corner */}
      <TouchableOpacity style={styles.helpButton}>
        <Text style={styles.helpButtonText}>?</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  // Main container with light background gradient effect
  container: {
    flex: 1,
    backgroundColor: '#FEF2F2', // Light red background (from-red-50)
  },
  scrollView: {
    flex: 1,
  },
  // Header section styles
  headerContainer: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 24,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#111827', // gray-900
  },
  headerSubtitle: {
    color: '#4B5563', // gray-600
    marginTop: 4,
  },
  headerIconContainer: {
    backgroundColor: '#FEE2E2', // red-100
    borderRadius: 50,
    padding: 12,
  },
  // Main content area
  contentContainer: {
    paddingHorizontal: 24,
    gap: 24, // Note: gap might not work on older RN versions, use marginBottom instead
  },
  // 911 Emergency call button styles
  emergencyCallButton: {
    backgroundColor: '#DC2626', // red-600
    borderRadius: 16,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8, // Android shadow
    marginBottom: 24,
  },
  emergencyCallTextContainer: {
    marginLeft: 16,
    flex: 1,
  },
  emergencyCallTitle: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  emergencyCallSubtitle: {
    color: '#FECACA', // red-100 tint
    marginTop: 4,
  },
  // Report Emergency card styles
  reportEmergencyContainer: {
    backgroundColor: '#3B82F6', // blue-500/600 gradient approximation
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    marginBottom: 24,
  },
  reportEmergencyContent: {
    alignItems: 'center',
    marginBottom: 16,
  },
  cameraIconContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)', // white with 20% opacity
    borderRadius: 50,
    padding: 16,
    marginBottom: 12,
  },
  reportEmergencyTitle: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  reportEmergencySubtitle: {
    color: '#DBEAFE', // blue-100 tint
    textAlign: 'center',
    marginTop: 8,
  },
  startReportButton: {
    backgroundColor: 'white',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 32,
  },
  startReportButtonText: {
    color: '#2563EB', // blue-600
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 18,
  },
  // How It Works section styles
  howItWorksContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 24,
  },
  howItWorksTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827', // gray-900
    marginBottom: 16,
  },
  stepContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stepMarginBottom: {
    marginBottom: 20,
  },
  stepNumberContainer: {
    backgroundColor: '#DBEAFE', // blue-100
    borderRadius: 20,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stepNumber: {
    color: '#2563EB', // blue-600
    fontWeight: 'bold',
  },
  stepTextContainer: {
    flex: 1,
  },
  stepTitle: {
    color: '#111827', // gray-900
    fontWeight: '600',
    fontSize: 16,
  },
  stepDescription: {
    color: '#4B5563', // gray-600
    fontWeight: '400',
  },
  // Floating help button
  helpButton: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    backgroundColor: '#1F2937', // gray-800
    borderRadius: 28,
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  helpButtonText: {
    color: 'white',
    fontSize: 24,
    fontWeight: 'bold',
  },
});

export default HomeScreen;