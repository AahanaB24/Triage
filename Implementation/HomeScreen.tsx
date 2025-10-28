   import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Linking,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NavigationProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

interface HomeScreenProps {
  navigation: NavigationProp;
}

const HomeScreen: React.FC = ({ navigation }) => {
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
    
      
        {/* Header */}
        
          
            
              
                Emergency Response
              
              
                Ready to help 24/7
              
            
            
              
            
          
        

        
          {/* 911 Alert */}
          
            
            
              
                Life-threatening emergency?
              
              
                Call 911 immediately
              
            
          

          {/* Main Emergency Button */}
          
            
              
                
              
              
                Report Emergency
              
              
                Take a photo and get instant AI-powered guidance
              
            

            <TouchableOpacity
              onPress={() => navigation.navigate('Camera')}
              className="bg-white rounded-2xl py-4 px-8"
            >
              
                Start Emergency Report
              
            
          

          {/* How It Works */}
          
            
              How It Works
            
            
            {steps.map((step, index) => (
              <View
                key={step.number}
                className={`flex-row items-start ${
                  index !== steps.length - 1 ? 'mb-5' : ''
                }`}
              >
                
                  
                    {step.number}
                  
                
                
                  
                    {step.title}{' '}
                    
                      {step.description}
                    
                  
                
              
            ))}
          
        
      

      {/* Help Button */}
      
        ?
      
    
  );
};

export default HomeScreen;