import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import OnboardingStack from './OnboardingStack';
import MainTabs from './TabNavigator';
import AddTaskModal from '../screens/AddTaskModal';
import TaskDetailsModal from '../screens/TaskDetailsModal';
import FocusScreen from '../screens/FocusScreen';

const Stack = createNativeStackNavigator();

export default function RootNavigator({ hasProfile, onProfileCreated }) {
  return (
    <Stack.Navigator>
      {!hasProfile ? (
        <Stack.Screen name="Onboarding" options={{ headerShown: false }}>
          {() => <OnboardingStack onDone={onProfileCreated} />}
        </Stack.Screen>
      ) : (
        <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
      )}

      <Stack.Screen
        name="AddTask"
        component={AddTaskModal}
        options={{ presentation: 'modal', title: 'New Task' }}
      />
      <Stack.Screen
        name="TaskDetails"
        component={TaskDetailsModal}
        options={{ presentation: 'modal', title: 'Task Details' }}
      />
      <Stack.Screen
        name="Focus"
        component={FocusScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}
