import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './src/screens/HomeScreen';
import CameraScreen from './src/screens/CameraScreen';
import InstructionsScreen from './src/screens/InstructionsScreen';
import EmergencyLoginScreen from './EmergencyLoginScreen';
import FirstResponderDashboard from './src/screens/FirstResponderDashboard';
import IncidentDetailScreen from './src/screens/IncidentDetailScreen';



// Define navigation types for better TypeScript support
type RootStackParamList = {
  Home: undefined;
  IncidentDetail: { incident: any };
  Camera: undefined;
  FirstResponderDashboard: undefined;
  Instructions: { imageUri: string };
  EmergencyLogin: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="EmergencyLogin"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="EmergencyLogin" component={EmergencyLoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="FirstResponderDashboard" component={FirstResponderDashboard} options={{ headerShown: false }} />
        <Stack.Screen name="Camera" component={CameraScreen} />
        <Stack.Screen name="IncidentDetail" component={IncidentDetailScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Instructions" component={InstructionsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}