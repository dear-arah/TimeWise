import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import WelcomeScreen from '../screens/onboarding/WelcomeScreen';
import InfoScreen from '../screens/onboarding/InfoScreen';

const Stack = createNativeStackNavigator();

export default function OnboardingStack({ onDone }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Welcome" component={WelcomeScreen} initialParams={{ onDone }} />
      <Stack.Screen name="Info" component={InfoScreen} initialParams={{ onDone }} />
    </Stack.Navigator>
  );
}
