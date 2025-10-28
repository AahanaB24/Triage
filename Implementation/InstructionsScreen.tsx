import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NavigationProp, RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

interface InstructionsScreenProps {
  navigation: NavigationProp;
  route: RouteProp;
}

const InstructionsScreen: React.FC = ({
  navigation,
  route
}) => {
  const [isLoading, setIsLoading] = useState(true);
  const { imageUri } = route.params;

  useEffect(() => {
    // Simulate loading AI analysis
    setTimeout(() => setIsLoading(false), 1500);
  }, []);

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

  if (isLoading) {
    return (
      
        
        Analyzing situation...
      
    );
  }

  return (
    
      
        {/* Header */}
        
          
            
              
                Emergency Analysis
              
              
                AI-Powered Guidance
              
            
            <TouchableOpacity
              onPress={() => navigation.navigate('Home')}
              className="bg-red-700 rounded-full p-2"
            >
              
            
          
        

        {/* Captured Image */}
        
          
        

        {/* Instructions */}
        
          Instructions
          
          {instructions.map((instruction, index) => (
            <View
              key={index}
              className={`bg-gray-50 rounded-2xl p-4 mb-3 ${
                instruction.priority === 'high' ? 'border-2 border-red-500' : ''
              }`}
            >
              
                <View
                  className={`rounded-full p-3 mr-3 ${
                    instruction.priority === 'high'
                      ? 'bg-red-100'
                      : 'bg-blue-100'
                  }`}
                >
                  <Ionicons
                    name={instruction.icon as any}
                    size={24}
                    color={instruction.priority === 'high' ? '#DC2626' : '#2563EB'}
                  />
                
                
                  
                    {instruction.title}
                  
                  
                    {instruction.description}
                  
                
              
            
          ))}
        

        {/* Action Buttons */}
        
          
            
              Call 911 Now
            
          
          
          
            
              Share Location
            
          
        
      
    
  );
};

export default InstructionsScreen;