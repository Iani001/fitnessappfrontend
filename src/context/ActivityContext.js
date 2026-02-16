import React, { createContext, useState, useContext } from 'react';
import { activityAPI } from '../services/apiService';

const ActivityContext = createContext();

export const ActivityProvider = ({ children }) => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchActivities = async () => {
    setLoading(true);
    try {
      const activitiesData = await activityAPI.getActivities();
      setActivities(activitiesData);
      return activitiesData;
    } catch (error) {
      console.error('Error fetching activities:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logActivity = async (activityData) => {
    try {
      const newActivity = await activityAPI.createActivity(activityData);
      setActivities(prev => [...prev, newActivity]);
      return newActivity;
    } catch (error) {
      console.error('Error logging activity:', error);
      throw error;
    }
  };

  const value = {
    activities,
    loading,
    fetchActivities,
    logActivity
  };

  return (
    <ActivityContext.Provider value={value}>
      {children}
    </ActivityContext.Provider>
  );
};

export const useActivity = () => {
  const context = useContext(ActivityContext);
  if (!context) {
    throw new Error('useActivity must be used within an ActivityProvider');
  }
  return context;
};

export default ActivityContext;