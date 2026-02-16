import React, { useState } from 'react';
import { View, Text, TextInput, Picker, Button, StyleSheet } from 'react-native';

const GOAL_TYPES = [
  { id: 'weight_loss', name: 'Weight Loss' },
  { id: 'muscle_gain', name: 'Muscle Gain' },
  { id: 'endurance', name: 'Endurance' },
  { id: 'flexibility', name: 'Flexibility' },
  { id: 'strength', name: 'Strength' },
];

const FREQUENCIES = [
  { id: 'daily', name: 'Daily' },
  { id: '3_times_week', name: '3 Times/Week' },
  { id: '5_times_week', name: '5 Times/Week' },
];

const GoalForm = ({ onSubmit, onCancel }) => {
  const [goalType, setGoalType] = useState('weight_loss');
  const [target, setTarget] = useState('');
  const [frequency, setFrequency] = useState('daily');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderTime, setReminderTime] = useState('18:00');

  const handleSubmit = () => {
    onSubmit({
      goal_type: goalType,
      target_value: parseFloat(target),
      frequency,
      reminder_enabled: reminderEnabled,
      reminder_time: reminderTime,
    });
  };

  return (
    <View style={styles.formContainer}>
      <Text style={styles.formTitle}>Set New Goal</Text>
      
      <Text style={styles.label}>Goal Type</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={goalType}
          onValueChange={(itemValue) => setGoalType(itemValue)}
        >
          {GOAL_TYPES.map((type) => (
            <Picker.Item key={type.id} label={type.name} value={type.id} />
          ))}
        </Picker>
      </View>
      
      <Text style={styles.label}>Target</Text>
      <TextInput
        style={styles.input}
        placeholder="e.g., 5 kg loss, 10 lbs gain"
        value={target}
        onChangeText={setTarget}
        keyboardType="numeric"
      />
      
      <Text style={styles.label}>Workout Frequency</Text>
      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={frequency}
          onValueChange={(itemValue) => setFrequency(itemValue)}
        >
          {FREQUENCIES.map((freq) => (
            <Picker.Item key={freq.id} label={freq.name} value={freq.id} />
          ))}
        </Picker>
      </View>
      
      <View style={styles.buttonContainer}>
        <Button title="Cancel" onPress={onCancel} color="#888" />
        <Button title="Save Goal" onPress={handleSubmit} color="#4A90E2" />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  formContainer: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#eee',
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
    color: '#444',
  },
  label: {
    marginBottom: 5,
    fontWeight: '500',
    color: '#555',
  },
  input: {
    height: 40,
    backgroundColor: '#fff',
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 5,
    padding: 10,
    marginBottom: 15,
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 5,
    marginBottom: 15,
    overflow: 'hidden',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
});

export default GoalForm;