import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  Button, 
  FlatList, 
  Alert, 
  StyleSheet, 
  TouchableOpacity,
  ActivityIndicator,
  ScrollView
} from 'react-native';
import { useGoals } from '../context/GoalsContext';

const GoalsScreen = () => {
  const { goals, loading, fetchGoals, createGoal, deleteGoal } = useGoals();
  const [newGoal, setNewGoal] = useState('');
  const [goalType, setGoalType] = useState('distance');
  const [targetValue, setTargetValue] = useState('');
  const [frequency, setFrequency] = useState('daily');
  const [deadline, setDeadline] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchGoals();
  }, []);

  const validateForm = () => {
    const newErrors = {};
    
    if (!newGoal.trim()) {
      newErrors.newGoal = 'Goal description is required';
    }
    
    if (!targetValue || isNaN(targetValue) || parseFloat(targetValue) <= 0) {
      newErrors.targetValue = 'Please enter a valid target value';
    }
    
    if (deadline) {
      const today = new Date();
      const selectedDate = new Date(deadline);
      if (selectedDate <= today) {
        newErrors.deadline = 'Deadline must be a future date';
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddGoal = async () => {
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    try {
      await createGoal({
        goal_type: goalType,
        target_value: parseFloat(targetValue),
        frequency: frequency,
        deadline: deadline || null
      });
      setNewGoal('');
      setTargetValue('');
      setDeadline('');
      setErrors({});
      Alert.alert('Success', 'Goal created successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to create goal. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteGoal = async (goalId) => {
    Alert.alert(
      'Delete Goal',
      'Are you sure you want to delete this goal?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteGoal(goalId);
              Alert.alert('Success', 'Goal deleted successfully!');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete goal. Please try again.');
            }
          }
        }
      ]
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No deadline';
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  if (loading && goals.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>Loading goals...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>My Goals</Text>
      
      <View style={styles.formContainer}>
        <Text style={styles.sectionTitle}>Create New Goal</Text>
        
        <TextInput
          style={[styles.input, errors.newGoal && styles.inputError]}
          placeholder="Goal description"
          value={newGoal}
          onChangeText={setNewGoal}
        />
        {errors.newGoal && <Text style={styles.errorText}>{errors.newGoal}</Text>}
        
        <TextInput
          style={[styles.input, errors.targetValue && styles.inputError]}
          placeholder="Target value"
          value={targetValue}
          onChangeText={setTargetValue}
          keyboardType="numeric"
        />
        {errors.targetValue && <Text style={styles.errorText}>{errors.targetValue}</Text>}
        
        <TextInput
          style={[styles.input, errors.deadline && styles.inputError]}
          placeholder="Deadline (YYYY-MM-DD)"
          value={deadline}
          onChangeText={setDeadline}
        />
        {errors.deadline && <Text style={styles.errorText}>{errors.deadline}</Text>}
        
        <Text style={styles.label}>Goal Type:</Text>
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.typeButton, goalType === 'distance' && styles.typeButtonActive]}
            onPress={() => setGoalType('distance')}
          >
            <Text style={goalType === 'distance' ? styles.typeButtonTextActive : styles.typeButtonText}>
              Distance
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.typeButton, goalType === 'time' && styles.typeButtonActive]}
            onPress={() => setGoalType('time')}
          >
            <Text style={goalType === 'time' ? styles.typeButtonTextActive : styles.typeButtonText}>
              Time
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.typeButton, goalType === 'calories' && styles.typeButtonActive]}
            onPress={() => setGoalType('calories')}
          >
            <Text style={goalType === 'calories' ? styles.typeButtonTextActive : styles.typeButtonText}>
              Calories
            </Text>
          </TouchableOpacity>
        </View>
        
        <Text style={styles.label}>Frequency:</Text>
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.freqButton, frequency === 'daily' && styles.freqButtonActive]}
            onPress={() => setFrequency('daily')}
          >
            <Text style={frequency === 'daily' ? styles.freqButtonTextActive : styles.freqButtonText}>
              Daily
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.freqButton, frequency === 'weekly' && styles.freqButtonActive]}
            onPress={() => setFrequency('weekly')}
          >
            <Text style={frequency === 'weekly' ? styles.freqButtonTextActive : styles.freqButtonText}>
              Weekly
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.freqButton, frequency === 'monthly' && styles.freqButtonActive]}
            onPress={() => setFrequency('monthly')}
          >
            <Text style={frequency === 'monthly' ? styles.freqButtonTextActive : styles.freqButtonText}>
              Monthly
            </Text>
          </TouchableOpacity>
        </View>
        
        <Button 
          title={isSubmitting ? "Creating..." : "Add Goal"} 
          onPress={handleAddGoal} 
          disabled={isSubmitting}
        />
      </View>
      
      <Text style={styles.sectionTitle}>Your Goals:</Text>
      
      {goals.length === 0 ? (
        <Text style={styles.emptyText}>No goals yet. Create your first goal above!</Text>
      ) : (
        <FlatList
          data={goals}
          keyExtractor={(item) => item.goal_id.toString()}
          renderItem={({ item }) => (
            <View style={styles.goalItem}>
              <Text style={styles.goalText}>{item.description || 'No description'}</Text>
              <Text style={styles.goalDetail}>Type: {item.goal_type}</Text>
              <Text style={styles.goalDetail}>Target: {item.target_value}</Text>
              <Text style={styles.goalDetail}>Frequency: {item.frequency}</Text>
              <Text style={styles.goalDetail}>Deadline: {formatDate(item.deadline)}</Text>
              <Text style={styles.goalDetail}>
                Status: {item.completed ? 'Completed' : 'In Progress'}
              </Text>
              <Button 
                title="Delete" 
                onPress={() => handleDeleteGoal(item.goal_id)} 
                color="#FF3B30"
              />
            </View>
          )}
        />
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  formContainer: {
    marginBottom: 20,
  },
  input: {
    height: 40,
    borderColor: '#ccc',
    borderWidth: 1,
    marginBottom: 10,
    paddingHorizontal: 10,
    borderRadius: 5,
  },
  inputError: {
    borderColor: 'red',
  },
  errorText: {
    color: 'red',
    marginBottom: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  typeButton: {
    flex: 1,
    padding: 10,
    marginHorizontal: 5,
    backgroundColor: '#f0f0f0',
    borderRadius: 5,
    alignItems: 'center',
  },
  typeButtonActive: {
    backgroundColor: '#007AFF',
  },
  typeButtonText: {
    color: '#333',
  },
  typeButtonTextActive: {
    color: '#fff',
  },
  freqButton: {
    flex: 1,
    padding: 10,
    marginHorizontal: 5,
    backgroundColor: '#f0f0f0',
    borderRadius: 5,
    alignItems: 'center',
  },
  freqButtonActive: {
    backgroundColor: '#007AFF',
  },
  freqButtonText: {
    color: '#333',
  },
  freqButtonTextActive: {
    color: '#fff',
  },
  goalItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    marginBottom: 10,
  },
  goalText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  goalDetail: {
    fontSize: 14,
    marginBottom: 3,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    marginTop: 20,
    fontStyle: 'italic',
  },
});

export default GoalsScreen;