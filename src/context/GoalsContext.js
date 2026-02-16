import React, { createContext, useState, useContext } from 'react';
import { goalsAPI } from '../services/apiService';

const GoalsContext = createContext();

export const GoalsProvider = ({ children }) => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchGoals = async () => {
    setLoading(true);
    try {
      const goalsData = await goalsAPI.getGoals();
      setGoals(goalsData);
      return goalsData;
    } catch (error) {
      console.error('Error fetching goals:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const createGoal = async (goalData) => {
    setLoading(true);
    try {
      const newGoal = await goalsAPI.createGoal(goalData);
      setGoals(prev => [...prev, newGoal]);
      return newGoal;
    } catch (error) {
      console.error('Error creating goal:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateGoal = async (goalId, goalData) => {
    try {
      const updatedGoal = await goalsAPI.updateGoal(goalId, goalData);
      setGoals(prev => prev.map(goal => 
        goal.goal_id === goalId ? updatedGoal : goal
      ));
      return updatedGoal;
    } catch (error) {
      console.error('Error updating goal:', error);
      throw error;
    }
  };

  const deleteGoal = async (goalId) => {
    setLoading(true);
    try {
      await goalsAPI.deleteGoal(goalId);
      setGoals(prev => prev.filter(goal => goal.goal_id !== goalId));
    } catch (error) {
      console.error('Error deleting goal:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    goals,
    loading,
    fetchGoals,
    createGoal,
    updateGoal,
    deleteGoal
  };

  return (
    <GoalsContext.Provider value={value}>
      {children}
    </GoalsContext.Provider>
  );
};

export const useGoals = () => {
  const context = useContext(GoalsContext);
  if (!context) {
    throw new Error('useGoals must be used within a GoalsProvider');
  }
  return context;
};

export default GoalsContext;




// import React, { createContext, useState, useContext } from 'react';
// import { goalsAPI } from '../services/apiService';

// const GoalsContext = createContext();

// export const GoalsProvider = ({ children }) => {
//   const [goals, setGoals] = useState([]);
//   const [loading, setLoading] = useState(false);

//   const fetchGoals = async () => {
//     setLoading(true);
//     try {
//       const goalsData = await goalsAPI.getGoals();
//       setGoals(goalsData);
//       return goalsData;
//     } catch (error) {
//       console.error('Error fetching goals:', error);
//       throw error;
//     } finally {
//       setLoading(false);
//     }
//   };

//   const createGoal = async (goalData) => {
//     try {
//       const newGoal = await goalsAPI.createGoal(goalData);
//       setGoals(prev => [...prev, newGoal]);
//       return newGoal;
//     } catch (error) {
//       console.error('Error creating goal:', error);
//       throw error;
//     }
//   };

//   const updateGoal = async (goalId, goalData) => {
//     try {
//       const updatedGoal = await goalsAPI.updateGoal(goalId, goalData);
//       setGoals(prev => prev.map(goal => 
//         goal.goal_id === goalId ? updatedGoal : goal
//       ));
//       return updatedGoal;
//     } catch (error) {
//       console.error('Error updating goal:', error);
//       throw error;
//     }
//   };

//   const deleteGoal = async (goalId) => {
//     try {
//       await goalsAPI.deleteGoal(goalId);
//       setGoals(prev => prev.filter(goal => goal.goal_id !== goalId));
//     } catch (error) {
//       console.error('Error deleting goal:', error);
//       throw error;
//     }
//   };

//   const value = {
//     goals,
//     loading,
//     fetchGoals,
//     createGoal,
//     updateGoal,
//     deleteGoal
//   };

//   return (
//     <GoalsContext.Provider value={value}>
//       {children}
//     </GoalsContext.Provider>
//   );
// };

// export const useGoals = () => {
//   const context = useContext(GoalsContext);
//   if (!context) {
//     throw new Error('useGoals must be used within a GoalsProvider');
//   }
//   return context;
// };

// export default GoalsContext;