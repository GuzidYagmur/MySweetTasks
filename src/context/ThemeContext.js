import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { THEMES } from '../theme/colors';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [themeKey, setThemeKey] = useState('pink');

  useEffect(() => {
    AsyncStorage.getItem('app_theme').then(saved => {
      if (saved && THEMES[saved]) setThemeKey(saved);
    });
  }, []);

  const setTheme = async (key) => {
    setThemeKey(key);
    await AsyncStorage.setItem('app_theme', key);
  };

  return (
    <ThemeContext.Provider value={{ colors: THEMES[themeKey], themeKey, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
