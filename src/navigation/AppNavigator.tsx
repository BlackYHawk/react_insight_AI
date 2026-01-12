import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import PlanListScreen from '../screens/PlanListScreen';
import CreatePlanScreen from '../screens/CreatePlanScreen';
import EditPlanScreen from '../screens/EditPlanScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import VoiceInputScreen from '../screens/VoiceInputScreen';

const Stack = createStackNavigator();

export default function AppNavigator() {
  const [isFirstLaunch, setIsFirstLaunch] = useState<boolean | null>(null);

  useEffect(() => {
    const checkFirstLaunch = async () => {
      try {
        const value = await AsyncStorage.getItem('@onboarding_completed');
        if (value === 'true') {
          setIsFirstLaunch(false);
        } else {
          setIsFirstLaunch(true);
        }
      } catch (error) {
        console.error('Failed to check onboarding status:', error);
        setIsFirstLaunch(true);
      }
    };

    checkFirstLaunch().catch(error => {
      console.error('Unexpected error in checkFirstLaunch:', error);
    });
  }, []);

  if (isFirstLaunch === null) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerStyle: {
              backgroundColor: '#007AFF',
            },
            headerTintColor: '#FFFFFF',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          {isFirstLaunch && (
            <Stack.Screen
              name="Onboarding"
              component={OnboardingScreen}
              options={{ headerShown: false }}
            />
          )}
          <Stack.Screen
            name="PlanList"
            component={PlanListScreen}
            options={{ title: 'My Plans' }}
          />
          <Stack.Screen
            name="CreatePlan"
            component={CreatePlanScreen}
            options={{ title: 'Create Plan' }}
          />
          <Stack.Screen
            name="EditPlan"
            component={EditPlanScreen}
            options={{ title: 'Edit Plan' }}
          />
          <Stack.Screen
            name="VoiceInput"
            component={VoiceInputScreen}
            options={{ title: 'Voice Input' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
