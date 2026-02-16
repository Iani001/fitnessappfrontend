import API from '../api/index';

// Goals API
export const goalsAPI = {
  // Get all goals for user
  getGoals: async () => {
    try {
      const response = await API.get('/goals');
      return response.data;
    } catch (error) {
      console.error('Get goals error:', error);
      throw error;
    }
  },

  // Create a new goal
  createGoal: async (goalData) => {
    try {
      const response = await API.post('/goals', goalData);
      return response.data;
    } catch (error) {
      console.error('Create goal error:', error);
      throw error;
    }
  },

  // Update a goal
  updateGoal: async (goalId, goalData) => {
    try {
      const response = await API.put('/goals/${goalId}, goalData');
      return response.data;
    } catch (error) {
      console.error('Update goal error:', error);
      throw error;
    }
  },

  // Delete a goal
  deleteGoal: async (goalId) => {
    try {
      const response = await API.delete('/goals/${goalId}');
      return response.data;
    } catch (error) {
      console.error('Delete goal error:', error);
      throw error;
    }
  }
};

// Profile API
export const profileAPI = {
  // Get user profile
  getProfile: async () => {
    try {
      const response = await API.get('/profile');
      return response.data;
    } catch (error) {
      console.error('Get profile error:', error);
      throw error;
    }
  },

  // Update user profile
  updateProfile: async (profileData) => {
    try {
      const response = await API.put('/profile', profileData);
      return response.data;
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  },
};
  // Activity API
export const activityAPI = {
  // Get all activities for user
  getActivities: async () => {
    try {
      const response = await API.get('/activities');
      return response.data;
    } catch (error) {
      console.error('Get activities error:', error);
      throw error;
    }
  },

  // Create a new activity
  createActivity: async (activityData) => {
    try {
      const response = await API.post('/activities', activityData);
      return response.data;
    } catch (error) {
      console.error('Create activity error:', error);
      throw error;
    }
  }
};

// Analytics API
export const analyticsAPI = {
  // Get analytics data
  getAnalytics: async () => {
    try {
      const response = await API.get('/analytics');
      return response.data;
    } catch (error) {
      console.error('Get analytics error:', error);
      throw error;
    }
  },

  // Generate a report
  generateReport: async (params) => {
    try {
      const response = await API.post('/reports', params);
      return response.data;
    } catch (error) {
      console.error('Generate report error:', error);
      throw error;
    }
  }
};