import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  ActivityIndicator
} from 'react-native';
import { useActivity } from '../context/ActivityContext';
import { useNavigation } from '@react-navigation/native';

const ProgressScreen = () => {
  const { activities, loading, fetchActivities } = useActivity();
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadActivities();
  }, []);

  const loadActivities = async () => {
    try {
      await fetchActivities();
    } catch (error) {
      console.error('Error loading activities:', error);
      Alert.alert('Error', 'Failed to load activities');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadActivities();
    setRefreshing(false);
  };

  const getActivityStats = () => {
    const stats = {
      totalActivities: activities.length,
      totalDuration: activities.reduce((sum, item) => sum + (item.duration || 0), 0),
      totalCalories: activities.reduce((sum, item) => sum + (item.calories_burned || 0), 0),
      totalDistance: activities.reduce((sum, item) => sum + (item.distance || 0), 0),
    };
    return stats;
  };

  const renderActivityItem = ({ item }) => (
    <TouchableOpacity style={styles.activityCard}>
      <View style={styles.cardHeader}>
        <Text style={styles.activityType}>{item.activity_type}</Text>
        <Text style={styles.activityDate}>
          {new Date(item.activity_date || item.testamp).toLocaleDateString()}
        </Text>
      </View>
      
      <View style={styles.cardDetails}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Duration:</Text>
          <Text style={styles.detailValue}>{item.duration} min</Text>
        </View>
        
        {item.calories_burned && (
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Calories:</Text>
            <Text style={styles.detailValue}>{item.calories_burned}</Text>
          </View>
        )}
        
        {item.distance && (
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Distance:</Text>
            <Text style={styles.detailValue}>{item.distance} km</Text>
          </View>
        )}
      </View>
      
      {item.notes && (
        <Text style={styles.notes} numberOfLines={2}>{item.notes}</Text>
      )}
    </TouchableOpacity>
  );

  const stats = getActivityStats();

  return (
    <View style={styles.container}>
      {/* Stats Summary */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.totalActivities}</Text>
          <Text style={styles.statLabel}>Activities</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.totalDuration}</Text>
          <Text style={styles.statLabel}>Minutes</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{stats.totalCalories}</Text>
          <Text style={styles.statLabel}>Calories</Text>
        </View>
      </View>

      {/* Activities List */}
      <FlatList
        data={activities}
        renderItem={renderActivityItem}
        keyExtractor={(item) => item.activity_id?.toString() || item.id?.toString() || Math.random().toString()}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#4CAF50']}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No activities logged yet</Text>
            <TouchableOpacity
              style={styles.logFirstButton}
              onPress={() => navigation.navigate('ActivityLog')}
            >
              <Text style={styles.logFirstButtonText}>Log Your First Activity</Text>
            </TouchableOpacity>
          </View>
        }
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>Activity History</Text>
            <Text style={styles.listSubtitle}>
              {activities.length} activity{activities.length !== 1 ? 's' : ''}
            </Text>
          </View>
        }
      />

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('ActivityLog')}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginTop: 20,
    padding: 15,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  listHeader: {
    paddingTop: 20,
    paddingBottom: 15,
  },
  listTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  listSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  activityCard: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  activityType: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  activityDate: {
    fontSize: 12,
    color: '#666',
  },
  cardDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
    marginBottom: 5,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 5,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  notes: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 10,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginBottom: 20,
  },
  logFirstButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  logFirstButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  fabText: {
    color: '#fff',
    fontSize: 30,
    fontWeight: 'bold',
  },
});

export default ProgressScreen;



// import React, { useState, useEffect } from 'react';
// import { View, Text, Button, Alert, StyleSheet, ScrollView } from 'react-native';
// import { useAnalytics } from '../context/AnalyticsContext';

// const ProgressScreen = () => {
//   const { analytics, report, loading, fetchAnalytics, generateReport } = useAnalytics();
//   const [reportType, setReportType] = useState('weekly');

//   useEffect(() => {
//     fetchAnalytics();
//   }, []);

//   const handleGenerateReport = async () => {
//     try {
//       await generateReport({ type: reportType });
//     } catch (error) {
//       Alert.alert('Error', 'Failed to generate report');
//     }
//   };

//   return (
//     <ScrollView style={styles.container}>
//       <Text style={styles.title}>Progress Tracking</Text>
      
//       {analytics && (
//         <View style={styles.section}>
//           <Text style={styles.sectionTitle}>Your Progress</Text>
//           <View style={styles.metric}>
//             <Text style={styles.metricLabel}>Total Activities:</Text>
//             <Text style={styles.metricValue}>{analytics.total_activities || 0}</Text>
//           </View>
//           <View style={styles.metric}>
//             <Text style={styles.metricLabel}>Calories Burned:</Text>
//             <Text style={styles.metricValue}>{analytics.total_calories || 0}</Text>
//           </View>
//           <View style={styles.metric}>
//             <Text style={styles.metricLabel}>Active Minutes:</Text>
//             <Text style={styles.metricValue}>{analytics.total_minutes || 0}</Text>
//           </View>
//         </View>
//       )}
      
//       <View style={styles.section}>
//         <Text style={styles.sectionTitle}>Generate Report</Text>
//         <Text>Select report type:</Text>
//         <View style={styles.buttonGroup}>
//           <Button 
//             title="Weekly" 
//             onPress={() => setReportType('weekly')} 
//             color={reportType === 'weekly' ? '#007AFF' : '#ccc'}
//           />
//           <Button 
//             title="Monthly" 
//             onPress={() => setReportType('monthly')} 
//             color={reportType === 'monthly' ? '#007AFF' : '#ccc'}
//           />
//         </View>
//         <Button 
//           title={loading ? "Generating..." : "Generate Report"} 
//           onPress={handleGenerateReport} 
//           disabled={loading}
//         />
//       </View>
      
//       {report && (
//         <View style={styles.section}>
//           <Text style={styles.sectionTitle}>Your Report</Text>
//           <Text style={styles.reportText}>{report.summary}</Text>
//           {/* Add more report details here */}
//         </View>
//       )}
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
//   section: {
//     marginBottom: 30,
//   },
//   sectionTitle: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     marginBottom: 15,
//   },
//   metric: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     marginBottom: 10,
//   },
//   metricLabel: {
//     fontSize: 16,
//   },
//   metricValue: {
//     fontSize: 16,
//     fontWeight: 'bold',
//   },
//   buttonGroup: {
//     flexDirection: 'row',
//     justifyContent: 'space-around',
//     marginVertical: 15,
//   },
//   reportText: {
//     fontSize: 16,
//     lineHeight: 24,
//   },
// });

// export default ProgressScreen;