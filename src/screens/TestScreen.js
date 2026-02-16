// Create a new file: src/screens/TestScreen.js
import React from 'react';
import { View, Text } from 'react-native';

const TestScreen = () => {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Test Screen - No Context Used</Text>
    </View>
  );
};

export default TestScreen;