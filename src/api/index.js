import axios from 'axios';
// Update this with your ngrok URL
const API_BASE_URL = 'https://fbc2-41-89-51-26.ngrok-free.app';

console.log('API base URL:', API_BASE_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});


// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log('Making API request:', config.method?.toUpperCase(), config.url, config.data);
    return config;
  },
  (error) => {
    // console.error('Request error:', error);
    return Promise.reject(error);
  }
);
// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log('Making API request:', config.method, config.url);
    return config;
  },
  (error) => {
    // console.error('Request error:', error);
    return Promise.reject(error);
  }
);


// Response interceptor for logging
api.interceptors.response.use(
  (response) => {
    console.log('API response received:', response.status, response.data);
    return response;
  },
  (error) => {
    // console.error('API response error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log('Making API request:', config.method, config.url);
    return config;
  },
  (error) => {
    // console.error('Request error:', error);
    return Promise.reject(error);
  }
);

export const API = {
  // Get all goals for a user
  getGoals: (userId) => {
    console.log('Fetching goals for user:', userId);
    return api.get(`/goals/${userId}`);
  },

  // Create a new goal
  createGoal: (goalData) => {
    // console.log('Creating new goal:', goalData);
    return api.post('/goals', goalData);
  },

  // Update a goal
  updateGoal: (goalId, goalData) => {
    // console.log('Updating goal:', goalId, goalData);
    return api.put(`/goals/${goalId}`, goalData);
  },

  // Delete a goal
  deleteGoal: (goalId) => {
    // console.log('Deleting goal:', goalId);
    return api.delete(`/goals/${goalId}`);
  },
};

export default api;
