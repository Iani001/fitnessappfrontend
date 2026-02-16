import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Alert,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Modal
} from 'react-native';
import { useActivity } from '../context/ActivityContext';
import { useNavigation } from '@react-navigation/native';
import DateTimePicker from '@react-navigation/native';

const ActivityLogScreen = () => {
  const { loading, logActivity, fetchActivities } = useActivity();
  const navigation = useNavigation();
  
  const [formData, setFormData] = useState({
    activity_type: '',
    duration: '',
    calories_burned: '',
    distance: '',
    notes: '',
    activity_date: new Date().toISOString().split('T')[0] // Default to today
  });
  
  const [validationErrors, setValidationErrors] = useState({});
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [recentActivity, setRecentActivity] = useState(null);

  // Popular activity types
  const activityTypes = [
    'Running', 'Walking', 'Cycling', 'Swimming', 'Yoga',
    'Weight Training', 'HIIT', 'Pilates', 'Rowing', 'Hiking',
    'Dancing', 'Basketball', 'Soccer', 'Tennis', 'Boxing'
  ];

  // Initialize component
  useEffect(() => {
    loadActivities();
  }, []);

  const loadActivities = async () => {
    try {
      await fetchActivities();
    } catch (error) {
      console.error('Failed to load activities:', error);
    }
  };

  // Validate form data
  const validateForm = () => {
    const errors = {};
    
    if (!formData.activity_type.trim()) {
      errors.activity_type = 'Activity type is required';
    }
    
    if (!formData.duration) {
      errors.duration = 'Duration is required';
    } else if (isNaN(formData.duration) || parseInt(formData.duration) <= 0) {
      errors.duration = 'Please enter a valid duration (minutes)';
    }
    
    if (formData.calories_burned && 
        (isNaN(formData.calories_burned) || parseInt(formData.calories_burned) < 0)) {
      errors.calories_burned = 'Please enter valid calories';
    }
    
    if (formData.distance && 
        (isNaN(formData.distance) || parseFloat(formData.distance) < 0)) {
      errors.distance = 'Please enter valid distance';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle form submission
  const handleLogActivity = async () => {
    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please check the form for errors');
      return;
    }

    try {
      // Prepare data for API
      const activityPayload = {
        activity_type: formData.activity_type,
        duration: parseInt(formData.duration),
        calories_burned: formData.calories_burned ? parseInt(formData.calories_burned) : null,
        distance: formData.distance ? parseFloat(formData.distance) : null,
        notes: formData.notes || null
      };

      console.log('Submitting activity:', activityPayload);
      
      // Call the context logActivity function
      const newActivity = await logActivity(activityPayload);
      console.log('Activity logged successfully:', newActivity);
      
      // Store recent activity for success modal
      setRecentActivity(newActivity);
      
      // Show success modal
      setShowSuccessModal(true);
      
      // Reset form after successful submission
      setTimeout(() => {
        resetForm();
      }, 500);
      
      // Refresh activities list
      await fetchActivities();
      
    } catch (error) {
      console.error('Error logging activity:', error);
      Alert.alert(
        'Logging Failed',
        error.message || 'Unable to log activity. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  // Reset form to initial state
  const resetForm = () => {
    setFormData({
      activity_type: '',
      duration: '',
      calories_burned: '',
      distance: '',
      notes: '',
      activity_date: new Date().toISOString().split('T')[0]
    });
    setValidationErrors({});
    setRecentActivity(null);
  };

  // Quick fill functions for testing
  const quickFillRunning = () => {
    setFormData({
      activity_type: 'Running',
      duration: '30',
      calories_burned: '300',
      distance: '5',
      notes: 'Morning run in the park',
      activity_date: new Date().toISOString().split('T')[0]
    });
  };

  const quickFillYoga = () => {
    setFormData({
      activity_type: 'Yoga',
      duration: '60',
      calories_burned: '200',
      distance: '',
      notes: 'Evening yoga session for relaxation',
      activity_date: new Date().toISOString().split('T')[0]
    });
  };

  const quickFillCycling = () => {
    setFormData({
      activity_type: 'Cycling',
      duration: '45',
      calories_burned: '400',
      distance: '15',
      notes: 'Cycling along the river trail',
      activity_date: new Date().toISOString().split('T')[0]
    });
  };

  // Calculate estimated calories based on activity type and duration
  const estimateCalories = () => {
    if (!formData.activity_type || !formData.duration) return;
    
    const duration = parseInt(formData.duration) || 0;
    let caloriesPerMinute = 5; // Default
    
    switch(formData.activity_type.toLowerCase()) {
      case 'running':
        caloriesPerMinute = 10;
        break;
      case 'cycling':
        caloriesPerMinute = 8;
        break;
      case 'swimming':
        caloriesPerMinute = 7;
        break;
      case 'weight training':
        caloriesPerMinute = 6;
        break;
      case 'hiit':
        caloriesPerMinute = 9;
        break;
      case 'yoga':
        caloriesPerMinute = 3;
        break;
      case 'walking':
        caloriesPerMinute = 4;
        break;
    }
    
    const estimatedCalories = caloriesPerMinute * duration;
    setFormData(prev => ({
      ...prev,
      calories_burned: estimatedCalories.toString()
    }));
  };

  // Success Modal Component
  const SuccessModal = () => (
    <Modal
      animationType="slide"
      transparent={true}
      visible={showSuccessModal}
      onRequestClose={() => setShowSuccessModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>🎉 Activity Logged!</Text>
          {recentActivity && (
            <View style={styles.activitySummary}>
              <Text style={styles.summaryText}>
                <Text style={styles.summaryLabel}>Activity: </Text>
                {recentActivity.activity_type}
              </Text>
              <Text style={styles.summaryText}>
                <Text style={styles.summaryLabel}>Duration: </Text>
                {recentActivity.duration} minutes
              </Text>
              {recentActivity.calories_burned && (
                <Text style={styles.summaryText}>
                  <Text style={styles.summaryLabel}>Calories: </Text>
                  {recentActivity.calories_burned} burned
                </Text>
              )}
              {recentActivity.distance && (
                <Text style={styles.summaryText}>
                  <Text style={styles.summaryLabel}>Distance: </Text>
                  {recentActivity.distance} km
                </Text>
              )}
            </View>
          )}
          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.modalButton, styles.viewProgressButton]}
              onPress={() => {
                setShowSuccessModal(false);
                navigation.navigate('Progress');
              }}
            >
              <Text style={styles.modalButtonText}>View Progress</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.closeButton]}
              onPress={() => setShowSuccessModal(false)}
            >
              <Text style={styles.modalButtonText}>Add Another</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Log New Activity</Text>
        
        {/* Quick Test Section */}
        <View style={styles.testSection}>
          <Text style={styles.testTitle}>Quick Test Data:</Text>
          <View style={styles.testButtons}>
            <TouchableOpacity
              style={[styles.testButton, { backgroundColor: '#4CAF50' }]}
              onPress={quickFillRunning}
            >
              <Text style={styles.testButtonText}>Running</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.testButton, { backgroundColor: '#2196F3' }]}
              onPress={quickFillCycling}
            >
              <Text style={styles.testButtonText}>Cycling</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.testButton, { backgroundColor: '#9C27B0' }]}
              onPress={quickFillYoga}
            >
              <Text style={styles.testButtonText}>Yoga</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Activity Type */}
        <View style={styles.section}>
          <Text style={styles.label}>
            Activity Type <Text style={styles.required}>*</Text>
          </Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.chipContainer}
          >
            {activityTypes.map(type => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.chip,
                  formData.activity_type === type && styles.chipSelected
                ]}
                onPress={() => setFormData({...formData, activity_type: type})}
              >
                <Text style={[
                  styles.chipText,
                  formData.activity_type === type && styles.chipTextSelected
                ]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TextInput
            style={[
              styles.input,
              validationErrors.activity_type && styles.inputError
            ]}
            placeholder="Or enter custom activity type"
            value={formData.activity_type}
            onChangeText={(text) => setFormData({...formData, activity_type: text})}
          />
          {validationErrors.activity_type && (
            <Text style={styles.errorText}>{validationErrors.activity_type}</Text>
          )}
        </View>

        {/* Duration */}
        <View style={styles.section}>
          <Text style={styles.label}>
            Duration (minutes) <Text style={styles.required}>*</Text>
          </Text>
          <TextInput
            style={[
              styles.input,
              validationErrors.duration && styles.inputError
            ]}
            placeholder="e.g., 30"
            value={formData.duration}
            onChangeText={(text) => setFormData({...formData, duration: text})}
            keyboardType="numeric"
          />
          {validationErrors.duration && (
            <Text style={styles.errorText}>{validationErrors.duration}</Text>
          )}
        </View>

        {/* Distance */}
        <View style={styles.section}>
          <Text style={styles.label}>Distance</Text>
          <View style={styles.distanceRow}>
            <TextInput
              style={[
                styles.input,
                styles.distanceInput,
                validationErrors.distance && styles.inputError
              ]}
              placeholder="e.g., 5.2"
              value={formData.distance}
              onChangeText={(text) => setFormData({...formData, distance: text})}
              keyboardType="decimal-pad"
            />
            <View style={styles.unitContainer}>
              <Text style={styles.unitText}>km</Text>
            </View>
          </View>
          {validationErrors.distance && (
            <Text style={styles.errorText}>{validationErrors.distance}</Text>
          )}
        </View>

        {/* Calories */}
        <View style={styles.section}>
          <Text style={styles.label}>Calories Burned</Text>
          <View style={styles.calorieRow}>
            <TextInput
              style={[
                styles.input,
                styles.calorieInput,
                validationErrors.calories_burned && styles.inputError
              ]}
              placeholder="e.g., 300"
              value={formData.calories_burned}
              onChangeText={(text) => setFormData({...formData, calories_burned: text})}
              keyboardType="numeric"
            />
            <TouchableOpacity
              style={styles.estimateButton}
              onPress={estimateCalories}
              disabled={!formData.activity_type || !formData.duration}
            >
              <Text style={styles.estimateButtonText}>Estimate</Text>
            </TouchableOpacity>
          </View>
          {validationErrors.calories_burned && (
            <Text style={styles.errorText}>{validationErrors.calories_burned}</Text>
          )}
          <Text style={styles.hint}>
            Leave empty if you don't know - you can use the estimate button
          </Text>
        </View>

        {/* Notes */}
        <View style={styles.section}>
          <Text style={styles.label}>Notes (Optional)</Text>
          <TextInput
            style={[styles.input, styles.notesInput]}
            placeholder="How did it go? Any notes about your activity..."
            value={formData.notes}
            onChangeText={(text) => setFormData({...formData, notes: text})}
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            loading && styles.submitButtonDisabled,
            (!formData.activity_type || !formData.duration) && styles.submitButtonDisabled
          ]}
          onPress={handleLogActivity}
          disabled={loading || !formData.activity_type || !formData.duration}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>
              {loading ? 'Logging...' : 'Log Activity'}
            </Text>
          )}
        </TouchableOpacity>

        {/* View Activities Button */}
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.navigate('Progress')}
        >
          <Text style={styles.secondaryButtonText}>View All Activities</Text>
        </TouchableOpacity>

        {/* Debug Info (optional - remove in production) */}
        <View style={styles.debugSection}>
          <Text style={styles.debugTitle}>Debug Info:</Text>
          <Text style={styles.debugText}>
            Form Data: {JSON.stringify(formData, null, 2)}
          </Text>
        </View>

      </ScrollView>

      {/* Success Modal */}
      <SuccessModal />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  testSection: {
    backgroundColor: '#e3f2fd',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  testTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1976d2',
    marginBottom: 10,
  },
  testButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  testButton: {
    flex: 1,
    marginHorizontal: 5,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  testButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  section: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  required: {
    color: '#f44336',
  },
  chipContainer: {
    marginBottom: 10,
  },
  chip: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    marginRight: 10,
    marginBottom: 5,
  },
  chipSelected: {
    backgroundColor: '#4CAF50',
  },
  chipText: {
    color: '#666',
    fontSize: 14,
  },
  chipTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  inputError: {
    borderColor: '#f44336',
    backgroundColor: '#ffebee',
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  distanceInput: {
    flex: 1,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
  },
  unitContainer: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderLeftWidth: 0,
    borderTopRightRadius: 8,
    borderBottomRightRadius: 8,
  },
  unitText: {
    color: '#666',
    fontWeight: '500',
  },
  calorieRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  calorieInput: {
    flex: 1,
    marginRight: 10,
  },
  estimateButton: {
    backgroundColor: '#6c757d',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 8,
  },
  estimateButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  notesInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  hint: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
    fontStyle: 'italic',
  },
  submitButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  submitButtonDisabled: {
    backgroundColor: '#a5d6a7',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  secondaryButton: {
    padding: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4CAF50',
    borderRadius: 8,
    marginBottom: 20,
  },
  secondaryButtonText: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: '600',
  },
  errorText: {
    color: '#f44336',
    fontSize: 14,
    marginTop: 5,
  },
  debugSection: {
    backgroundColor: '#f5f5f5',
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  debugTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 5,
  },
  debugText: {
    fontSize: 12,
    color: '#666',
    fontFamily: 'monospace',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 25,
    width: '85%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginBottom: 20,
  },
  activitySummary: {
    width: '100%',
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  summaryText: {
    fontSize: 16,
    marginBottom: 8,
    color: '#333',
  },
  summaryLabel: {
    fontWeight: '600',
    color: '#666',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  viewProgressButton: {
    backgroundColor: '#2196F3',
  },
  closeButton: {
    backgroundColor: '#6c757d',
  },
  modalButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});

export default ActivityLogScreen;



// import React, { useState } from 'react';
// import { View, Text, TextInput, Button, Alert, StyleSheet, ScrollView } from 'react-native';
// import { useActivity } from '../context/ActivityContext';

// const ActivityLogScreen = () => {
//   const { loading, logActivity } = useActivity();
//   const [formData, setFormData] = useState({
//     activity_type: '',
//     duration: '',
//     calories_burned: '',
//     distance: '',
//     notes: ''
//   });

//   const handleLogActivity = async () => {
//     if (!formData.activity_type) {
//       Alert.alert('Error', 'Activity type is required');
//       return;
//     }

//     try {
//       await logActivity({
//         ...formData,
//         duration: formData.duration ? parseInt(formData.duration) : null,
//         calories_burned: formData.calories_burned ? parseInt(formData.calories_burned) : null,
//         distance: formData.distance ? parseFloat(formData.distance) : null
//       });
      
//       Alert.alert('Success', 'Activity logged successfully');
//       setFormData({
//         activity_type: '',
//         duration: '',
//         calories_burned: '',
//         distance: '',
//         notes: ''
//       });
//     } catch (error) {
//       Alert.alert('Error', 'Failed to log activity');
//     }
//   };

//   return (
//     <ScrollView style={styles.container}>
//       <Text style={styles.title}>Log Activity</Text>
      
//       <TextInput
//         style={styles.input}
//         placeholder="Activity Type (e.g., Running, Cycling)"
//         value={formData.activity_type}
//         onChangeText={(text) => setFormData({...formData, activity_type: text})}
//       />
      
//       <TextInput
//         style={styles.input}
//         placeholder="Duration (minutes)"
//         value={formData.duration}
//         onChangeText={(text) => setFormData({...formData, duration: text})}
//         keyboardType="numeric"
//       />
      
//       <TextInput
//         style={styles.input}
//         placeholder="Calories Burned"
//         value={formData.calories_burned}
//         onChangeText={(text) => setFormData({...formData, calories_burned: text})}
//         keyboardType="numeric"
//       />
      
//       <TextInput
//         style={styles.input}
//         placeholder="Distance (miles or km)"
//         value={formData.distance}
//         onChangeText={(text) => setFormData({...formData, distance: text})}
//         keyboardType="numeric"
//       />
      
//       <TextInput
//         style={[styles.input, styles.textArea]}
//         placeholder="Notes"
//         value={formData.notes}
//         onChangeText={(text) => setFormData({...formData, notes: text})}
//         multiline
//         numberOfLines={3}
//       />
      
//       <Button 
//         title={loading ? "Logging..." : "Log Activity"} 
//         onPress={handleLogActivity} 
//         disabled={loading}
//       />
//     </ScrollView>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     padding: 20,
//   },
//   title: {
//     fontSize: 24,
//     fontWeight: 'bold',
//     marginBottom: 20,
//   },
//   input: {
//     borderWidth: 1,
//     borderColor: '#ccc',
//     borderRadius: 5,
//     padding: 10,
//     marginBottom: 15,
//   },
//   textArea: {
//     height: 80,
//     textAlignVertical: 'top',
//   },
// });

// export default ActivityLogScreen;