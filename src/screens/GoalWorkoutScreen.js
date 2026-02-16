import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, Alert, TouchableOpacity } from 'react-native';
import axios from 'axios';
import { API_BASE_URL } from '../config/api';

// Workouts mapped to goal types
const GOAL_WORKOUTS = {
  weight_loss: [
    { id: 1, name: 'Cardio Blast', duration: 30, calories: 300 },
    { id: 2, name: 'HIIT Circuit', duration: 25, calories: 280 },
    { id: 3, name: 'Fat Burn Walk', duration: 45, calories: 250 },
  ],
  muscle_gain: [
    { id: 4, name: 'Upper Body Strength', duration: 40, calories: 320 },
    { id: 5, name: 'Leg Day', duration: 45, calories: 350 },
    { id: 6, name: 'Full Body Power', duration: 50, calories: 380 },
  ],
  endurance: [
    { id: 7, name: 'Long Distance Run', duration: 60, calories: 500 },
    { id: 8, name: 'Cycling Endurance', duration: 75, calories: 600 },
    { id: 9, name: 'Swimming Workout', duration: 45, calories: 400 },
  ],
  flexibility: [
    { id: 10, name: 'Yoga Flow', duration: 30, calories: 150 },
    { id: 11, name: 'Stretching Routine', duration: 20, calories: 100 },
    { id: 12, name: 'Pilates Session', duration: 40, calories: 200 },
  ],
  strength: [
    { id: 13, name: 'Power Lifting', duration: 50, calories: 350 },
    { id: 14, name: 'Resistance Training', duration: 45, calories: 320 },
    { id: 15, name: 'Kettlebell Workout', duration: 35, calories: 300 },
  ],
};

const GoalWorkoutScreen = ({ route }) => {
  const { goal } = route.params;
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setWorkouts(GOAL_WORKOUTS[goal.goal_type] || []);
      setLoading(false);
    }, 500);
  }, [goal]);

  const handleLogWorkout = async (workout) => {
    try {
      setLoading(true);
      // You may want to add authentication headers if your API requires it
      await axios.post(`${API_BASE_URL}/activities`, {
        goal_id: goal.goal_id, // assuming goal object has goal_id
        activity_type: workout.name,
        duration: workout.duration,
        calories_burned: workout.calories,
        date: new Date().toISOString(), // optional: log the date
      });
      Alert.alert('Success', 'Workout logged successfully!');
    } catch (error) {
      console.error('Log workout error:', error?.response?.data || error.message);
      Alert.alert('Error', 'Failed to log workout');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Workouts for: {goal.goal_type.replace('_', ' ')}</Text>
      <Text style={styles.subtitle}>Target: {goal.target_value}</Text>
      {workouts.map(workout => (
        <TouchableOpacity
          key={workout.id}
          style={styles.workoutCard}
          onPress={() => handleLogWorkout(workout)}
        >
          <Text style={styles.workoutName}>{workout.name}</Text>
          <Text>Duration: {workout.duration} minutes</Text>
          <Text>Calories: {workout.calories}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
    textTransform: 'capitalize',
  },
  subtitle: {
    fontSize: 18,
    marginBottom: 20,
    color: '#666',
  },
  workoutCard: {
    backgroundColor: '#f0f0f0',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  workoutName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
});

export default GoalWorkoutScreen;