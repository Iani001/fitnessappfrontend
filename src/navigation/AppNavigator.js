import React from 'react';
// import AuthNavigator from './AuthNavigator';
import { createStackNavigator } from '@react-navigation/stack';
// import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import LoginScreen from '../screens/auth/LoginScreen';
import SignUpScreen from '../screens/auth/SignUpScreen';
import DashboardScreen from '../screens/DashboardScreen';
import GoalsScreen from '../screens/GoalsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ActivityLogScreen from '../screens/ActivityLogScreen';
import ProgressScreen from '../screens/ProgressScreen';

const Stack = createStackNavigator();
// const Tab = createBottomTabNavigator();

// // Create a tab navigator for the main app
// function MainTabNavigator() {
//   return (
//     <Tab.Navigator>
//       <Tab.Screen name="Dashboard" component={DashboardScreen} />
//       <Tab.Screen name="Goals" component={GoalsScreen} />
//       <Tab.Screen name="Profile" component={ProfileScreen} />
//       <Tab.Screen name="Activity" component={ActivityLogScreen} />
//       <Tab.Screen name="Progress" component={ProgressScreen} />
//     </Tab.Navigator>
//   );
// }

// Create the main stack navigator
const AppNavigator = () => {
  console.log('AppNavigator loaded');
   return (
    <Stack.Navigator 
      initialRouteName="Login"
      screenOptions={{
        headerShown: true,
        headerTitle: 'Fitness Tracker'
      }}
    >
      <Stack.Screen 
        name="Login" 
        component={LoginScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="SignUp" 
        component={SignUpScreen}
        options={{ headerShown: false }}
      />
       <Stack.Screen 
        name="Dashboard" 
        component={DashboardScreen} 
      />
      <Stack.Screen 
        name="Goals" 
        component={GoalsScreen} 
      />
      <Stack.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{ title: 'Edit Profile' }} 
      />
      <Stack.Screen 
        name="ActivityLog" 
        component={ActivityLogScreen} 
      />
      <Stack.Screen 
        name="Progress" 
        component={ProgressScreen} 
      />
    </Stack.Navigator>
  );
  };

export default AppNavigator;