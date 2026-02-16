import * as Notifications from 'expo-notifications';

// Configure notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Schedule workout reminders
export const scheduleWorkoutReminder = (goal) => {
  if (!goal.reminder_enabled) return;
  
  const [hours, minutes] = goal.reminder_time.split(':').map(Number);
  
  Notifications.scheduleNotificationAsync({
    content: {
      title: "Workout Reminder",
      body: `Time to work on your ${goal.goal_type.replace('_', ' ')} goal!`,
      sound: true,
    },
    trigger: {
      hour: hours,
      minute: minutes,
      repeats: true,
    },
  });
};

// Request permissions
export const requestNotificationPermissions = async () => {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert('Permission needed', 'Please enable notifications for workout reminders');
  }
  return status;
};