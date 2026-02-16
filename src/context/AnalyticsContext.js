import React, { createContext, useState, useContext } from 'react';
import { analyticsAPI } from '../services/apiService';

const AnalyticsContext = createContext();

export const AnalyticsProvider = ({ children }) => {
  const [analytics, setAnalytics] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const analyticsData = await analyticsAPI.getAnalytics();
      setAnalytics(analyticsData);
      return analyticsData;
    } catch (error) {
      console.error('Error fetching analytics:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const generateReport = async (reportParams) => {
    setLoading(true);
    try {
      const reportData = await analyticsAPI.generateReport(reportParams);
      setReport(reportData);
      return reportData;
    } catch (error) {
      console.error('Error generating report:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    analytics,
    report,
    loading,
    fetchAnalytics,
    generateReport
  };

  return (
    <AnalyticsContext.Provider value={value}>
      {children}
    </AnalyticsContext.Provider>
  );
};

export const useAnalytics = () => {
  const context = useContext(AnalyticsContext);
  if (!context) {
    throw new Error('useAnalytics must be used within an AnalyticsProvider');
  }
  return context;
};

export default AnalyticsContext;