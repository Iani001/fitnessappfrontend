import React from 'react';
import 'react-native-gesture-handler';
import { View, Text, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from './src/context/AuthContext';
import { GoalsProvider } from './src/context/GoalsContext';
import { ProfileProvider } from './src/context/ProfileContext';
import { ActivityProvider } from './src/context/ActivityContext';
import { AnalyticsProvider } from './src/context/AnalyticsContext';
import AppNavigator from './src/navigation/AppNavigator';
import { navigationRef } from './src/context/AuthContext';

// Simple fallback component for debugging
const DebugScreen = ({ message }) => {
  console.log('Rendering DebugScreen:', message);
  return (
    <View style={styles.debugContainer}>
      <Text style={styles.debugText}>{message}</Text>
    </View>
  );
};

// Error boundary component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <DebugScreen message={`Error: ${this.state.error?.message}`} />;
    }
  
    return this.props.children;
  }
}

const App = () => {
  console.log('App.js component loaded');
  
  try {
    return (
      <ErrorBoundary>
        <AuthProvider>
          <GoalsProvider>
            <ProfileProvider>
              <ActivityProvider>
                <AnalyticsProvider>
                  <NavigationContainer 
                    ref={navigationRef}
                    onReady={() => console.log('NavigationContainer is ready')}
                  >
                    <ErrorBoundary>
                      <AppNavigator />
                    </ErrorBoundary>
                  </NavigationContainer>
                </AnalyticsProvider>
              </ActivityProvider>
            </ProfileProvider>
          </GoalsProvider>
        </AuthProvider>
      </ErrorBoundary>
    );
  } catch (error) {
    console.error('Error in App component:', error);
      return <DebugScreen message={`Error: ${this.state.error?.message}`} />;
    }
  };

const styles = StyleSheet.create({
  debugContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    padding: 20,
  },
  debugText: {
    fontSize: 18,
    textAlign: 'center',
    color: '#333',
  },
});

export default App;