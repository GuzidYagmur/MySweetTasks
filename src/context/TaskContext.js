import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TaskContext = createContext(null);

const INITIAL_TASKS = [
  {
    id: '1',
    title: 'Morning Yoga Session',
    subtitle: null,
    time: '07:30 AM',
    completed: true,
    category: null,
    priority: 'Medium',
  },
  {
    id: '2',
    title: 'Grocery Shopping',
    subtitle: 'Completed at 09:15 AM',
    time: null,
    completed: true,
    category: null,
    priority: 'Low',
  },
  {
    id: '3',
    title: 'Weekly Team Sync',
    subtitle: 'Google Meet • 02:00 PM',
    time: '02:00 PM',
    completed: false,
    category: 'Work',
    priority: 'High',
  },
];

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function yesterdayStr() {
  const d = new Date(Date.now() - 86400000);
  return d.toISOString().split('T')[0];
}

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [streakData, setStreakData] = useState({ streak: 0, lastDate: null });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.multiGet(['tasks_data', 'streak_data']).then(pairs => {
      const savedTasks = pairs[0][1];
      const savedStreak = pairs[1][1];
      setTasks(savedTasks ? JSON.parse(savedTasks) : INITIAL_TASKS);
      if (savedStreak) setStreakData(JSON.parse(savedStreak));
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem('tasks_data', JSON.stringify(tasks));
  }, [tasks, loaded]);

  const addTask = (task) => {
    const newTask = {
      id: Date.now().toString(),
      title: task.title,
      subtitle: task.description || null,
      time: task.remindTime || null,
      completed: false,
      category: task.category !== 'Personal' ? task.category : null,
      priority: task.priority || 'Medium',
    };
    setTasks(prev => [newTask, ...prev]);
  };

  const toggleTask = (id) => {
    setTasks(prev => {
      const updated = prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
      const allDone = updated.length > 0 && updated.every(t => t.completed);
      if (allDone) {
        const today = todayStr();
        setStreakData(prev => {
          if (prev.lastDate === today) return prev;
          const newStreak = prev.lastDate === yesterdayStr() ? prev.streak + 1 : 1;
          const newData = { streak: newStreak, lastDate: today };
          AsyncStorage.setItem('streak_data', JSON.stringify(newData));
          return newData;
        });
      }
      return updated;
    });
  };

  const deleteTask = (id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  return (
    <TaskContext.Provider value={{ tasks, addTask, toggleTask, deleteTask, streak: streakData.streak }}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  return useContext(TaskContext);
}
