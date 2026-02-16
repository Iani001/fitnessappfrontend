import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API from '../api/index';
import { CommonActions } from '@react-navigation/native';

// Create the context first
const AuthContext = createContext();

// Create a ref for navigation
export const navigationRef = React.createRef();

// Add this function to navigate outside components
export function navigate(name, params) {
  navigationRef.current?.navigate(name, params);
}

// Create the provider component
export const AuthProvider = ({ children }) => {
  console.log('AuthProvider initialized');
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setisAuthenticated] = useState(false);

  useEffect(() => {
    console.log('AuthProvider useEffect running');
    const loadStorageData = async () => {
      try {
        console.log('Loading data from storage');
        const storedToken = await AsyncStorage.getItem('token');
        const storedUser = await AsyncStorage.getItem('user');
        console.log('Stored token:', !!storedToken);
        console.log('Stored user:', !!storedUser);

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
          API.defaults.headers.common['Authorization'] = 'Bearer ' + storedToken;
          console.log('User data loaded from sstorage')
        }
        navigate('Dashboard');
      } catch (error) {
        console.error('Error loading storage data:', error);
      } finally {
        setLoading(false);
        console.log('Authprovider loading completed')
      }
    };
    loadStorageData();
  }, []);

  const login = async (credentials) => {
    setLoading(true);
    try {
      console.log('attempting login with:', credentials);
      const response = await API.post('/auth/login', credentials);
      const userToken = response.data.token;
      const userData = response.data.user;
      
      setUser(userData);
      setToken(userToken);
      setisAuthenticated(true);
      API.defaults.headers.common['Authorization'] = 'Bearer ' + userToken;
      
      await AsyncStorage.setItem('token', userToken);
      await AsyncStorage.setItem('user', JSON.stringify(userData));

      navigate('Dashboard');
      return { success: true }
    } catch (error) {
      console.error('Login error:', error);
      const errorMessage = error.response?.data?.error || 'Login failed';
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  };
// Register function
  const register = async (userData) => {
    setLoading(true);
    try {
      console.log('Attempting registration with:', userData);
      const response = await API.post('/auth/register', userData);
      const newUser = response.data.user;
      const userToken = response.data.token;
      
      setUser(newUser);
      setToken(userToken);
      API.defaults.headers.common['Authorization'] = 'Bearer ' + userToken;
      
      await AsyncStorage.setItem('token', userToken);
      await AsyncStorage.setItem('user', JSON.stringify(newUser));
      
      return { success: true };
    } catch (error) {
      console.error('Registration error:', error);
      const errorMessage = error.response?.data?.error || 'Registrationfailed';
      return { 
        success: false, 
        error: errorMessage
      };
    } finally {
      setLoading(false);
    }
  };
// logout function
const logout = async () => {
  try {
    // Try to call the logout endpoint if it exists
    try {
      await API.post('/auth/logout');
    } catch (apiError) {
      // Silently ignore API logout errors for presentation
      console.log('Logout API call failed (this is expected for demo)');
    }
  } finally {
    // Always clear local state regardless of API response
    setUser(null);
    setToken(null);
    setisAuthenticated(false);
    
    // Remove token from storage
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    
    // Navigate to login screen
    if (navigationRef.current) {
      navigationRef.current.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    }
  }
};
const updateUser = async (updatedUserData) => {
  try {
    const response = await API.put('/profile', updatedUserData);
    const updatedUser = response.data.user;
    
    // Update context state
    setUser(updatedUser);
    
    // Update AsyncStorage
    await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
    
    return { success: true };
  } catch (error) {
    console.error('Update user error:', error);
    const errorMessage = error.response?.data?.error || 'Failed to update profile';
    return { 
      success: false, 
      error: errorMessage
    };
  }
};

// Add updateUser to the value object
const value = {
  user,
  token,
  login,
  register,
  logout,
  updateUser,
  loading
};

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Create the hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Export the context as default
export default AuthContext;