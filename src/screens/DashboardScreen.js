// DashboardScreen.js with Report Generation
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  ActivityIndicator,
  Alert
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import api from '../api/index';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';

const DashboardScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [activities, setActivities] = useState([]);
  const [goals, setGoals] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      // Try to load profile data
      try {
        const profileResponse = await api.get('/profile');
        setProfileData(profileResponse.data);
      } catch (profileError) {
        console.log('Profile load error:', profileError.message);
      }

      // Try to load activities
      try {
        const activitiesResponse = await api.get('/activities');
        setActivities(activitiesResponse.data);
      } catch (activitiesError) {
        console.log('Activities load error:', activitiesError.message);
      }

      // Try to load goals
      try {
        const goalsResponse = await api.get('/goals');
        setGoals(goalsResponse.data);
      } catch (goalsError) {
        console.log('Goals load error:', goalsError.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    setGeneratingReport(true);
    try {
      // Create report content
      const reportContent = generateReportContent();
      
      // Generate PDF
      const pdfUri = await generatePDF(reportContent);
      
      // Save to device
      await saveReportToDevice(pdfUri);
      
      Alert.alert('Success', 'Report generated and saved to your device!');
    } catch (error) {
      console.error('Report generation error:', error);
      Alert.alert('Error', 'Failed to generate report. Please try again.');
    } finally {
      setGeneratingReport(false);
    }
  };

  const generateReportContent = () => {
    const currentDate = new Date().toLocaleDateString();
    
    return {
      title: `Fitness Report - ${currentDate}`,
      user: profileData || user,
      activities: activities.slice(0, 10), // Last 10 activities
      goals: goals,
      summary: {
        totalActivities: activities.length,
        completedGoals: goals.filter(g => g.completed).length,
        totalGoals: goals.length,
        averageActivityDuration: activities.length > 0 ? 
          (activities.reduce((sum, a) => sum + (a.duration || 0), 0) / activities.length).toFixed(1) : 0
      }
    };
  };

  const generatePDF = async (content) => {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Fitness Report</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #4CAF50; text-align: center; }
            .section { margin-bottom: 20px; }
            .section-title { font-weight: bold; font-size: 18px; color: #333; border-bottom: 2px solid #4CAF50; padding-bottom: 5px; }
            .user-info { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
            .activity-table { width: 100%; border-collapse: collapse; }
            .activity-table th, .activity-table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            .activity-table th { background-color: #f2f2f2; }
            .summary { background-color: #f9f9f9; padding: 15px; border-radius: 5px; }
          </style>
        </head>
        <body>
          <h1>${content.title}</h1>
          
          <div class="section">
            <div class="section-title">User Information</div>
            <div class="user-info">
              <div><strong>Name:</strong> ${content.user.name}</div>
              <div><strong>Email:</strong> ${content.user.email}</div>
              <div><strong>Age:</strong> ${content.user.age}</div>
              <div><strong>Gender:</strong> ${content.user.gender}</div>
            </div>
          </div>
          
          <div class="section">
            <div class="section-title">Recent Activities</div>
            <table class="activity-table">
              <thead>
                <tr>
                  <th>Activity Type</th>
                  <th>Duration (min)</th>
                  <th>Calories Burned</th>
                  <th>Distance</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                ${content.activities.map(activity => `
                  <tr>
                    <td>${activity.activity_type || 'N/A'}</td>
                    <td>${activity.duration || '0'}</td>
                    <td>${activity.calories_burned || '0'}</td>
                    <td>${activity.distance || '0'} km</td>
                    <td>${new Date(activity.activity_date).toLocaleDateString() || 'N/A'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          
          <div class="section">
            <div class="section-title">Goals</div>
            <ul>
              ${content.goals.map(goal => `
                <li>${goal.goal_type}: ${goal.target_value} (${goal.completed ? 'Completed' : 'In Progress'})</li>
              `).join('')}
            </ul>
          </div>
          
          <div class="section">
            <div class="section-title">Summary</div>
            <div class="summary">
              <p><strong>Total Activities:</strong> ${content.summary.totalActivities}</p>
              <p><strong>Completed Goals:</strong> ${content.summary.completedGoals} / ${content.summary.totalGoals}</p>
              <p><strong>Average Activity Duration:</strong> ${content.summary.averageActivityDuration} minutes</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const { uri } = await Print.printToFileAsync({ html });
    return uri;
  };

  const saveReportToDevice = async (fileUri) => {
    const fileName = `Fitness_Report_${new Date().getTime()}.pdf`;
    const newPath = `{FileSystem.documentDirectory}${fileName}`;
    
    // Copy the file to a permanent location
    await FileSystem.copyAsync({
      from: fileUri,
      to: newPath
    });
    
    // Share the file (this will allow the user to save it wherever they want)
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(newPath);
    }
  };

  const handleViewProfile = () => {
    navigation.navigate('Profile');
  };

  const handleViewActivities = () => {
    navigation.navigate('Activities');
  };

  const handleViewGoals = () => {
    navigation.navigate('Goals');
  };

  const handleAddActivity = () => {
    navigation.navigate('AddActivity');
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      // Silently handle logout errors
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#4CAF50" />
        <Text>Loading dashboard...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.welcome}>Welcome back, {user?.name || 'User'}!</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Profile Summary</Text>
        {profileData ? (
          <>
            <Text>Email: {profileData.email}</Text>
            <Text>Age: {profileData.age}</Text>
            <Text>Gender: {profileData.gender}</Text>
          </>
        ) : (
          <Text>No profile data available</Text>
        )}
        <TouchableOpacity style={styles.button} onPress={handleViewProfile}>
          <Text style={styles.buttonText}>View Full Profile</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Recent Activities</Text>
        {activities.length > 0 ? (
          activities.slice(0, 3).map((activity, index) => (
            <View key={index} style={styles.activityItem}>
              <Text>{activity.activity_type} - {activity.duration} min</Text>
            </View>
          ))
        ) : (
          <Text>No activities recorded yet</Text>
        )}
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.button} onPress={handleViewActivities}>
            <Text style={styles.buttonText}>View All Activities</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={handleAddActivity}>
            <Text style={styles.buttonText}>Add New Activity</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Your Goals</Text>
        {goals.length > 0 ? (
          goals.slice(0, 3).map((goal, index) => (
            <View key={index} style={styles.goalItem}>
              <Text>{goal.goal_type}: {goal.target_value}</Text>
            </View>
          ))
        ) : (
          <Text>No goals set yet</Text>
        )}
        <TouchableOpacity style={styles.button} onPress={handleViewGoals}>
          <Text style={styles.buttonText}>Manage Goals</Text>
        </TouchableOpacity>
      </View>

      {/* Generate Report Button */}
      <TouchableOpacity 
        style={[styles.button, styles.reportButton]} 
        onPress={handleGenerateReport}
        disabled={generatingReport}
      >
        {generatingReport ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>Generate Report</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 15,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  welcome: {
    fontSize: 16,
    color: '#666',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#4CAF50',
  },
  activityItem: {
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  goalItem: {
    paddingVertical: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  button: {
    backgroundColor: '#4CAF50',
    padding: 12,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 10,
  },
  reportButton: {
    backgroundColor: '#2196F3',
    marginBottom: 15,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  logoutButton: {
    backgroundColor: '#f44336',
    padding: 15,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 20,
  },
  logoutButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default DashboardScreen;