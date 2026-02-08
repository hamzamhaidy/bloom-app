import AsyncStorage from '@react-native-async-storage/async-storage';
import { TestResult } from './types';

const LAST_RESULT_KEY = '@ivse:lastResult';
const HISTORY_KEY = '@ivse:history';
const MAX_HISTORY_ITEMS = 50;

/**
 * Save the last test result
 */
export const saveLastResult = async (result: TestResult): Promise<void> => {
  try {
    await AsyncStorage.setItem(LAST_RESULT_KEY, JSON.stringify(result));
  } catch (error) {
    console.error('Error saving last result:', error);
    throw error;
  }
};

/**
 * Get the last test result
 */
export const getLastResult = async (): Promise<TestResult | null> => {
  try {
    const data = await AsyncStorage.getItem(LAST_RESULT_KEY);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    console.error('Error getting last result:', error);
    return null;
  }
};

/**
 * Add result to history
 */
export const addToHistory = async (result: TestResult): Promise<void> => {
  try {
    const historyData = await AsyncStorage.getItem(HISTORY_KEY);
    const history: TestResult[] = historyData ? JSON.parse(historyData) : [];
    
    // Add new result at the beginning
    history.unshift(result);
    
    // Keep only the last MAX_HISTORY_ITEMS
    const trimmedHistory = history.slice(0, MAX_HISTORY_ITEMS);
    
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(trimmedHistory));
  } catch (error) {
    console.error('Error adding to history:', error);
    throw error;
  }
};

/**
 * Get all history
 */
export const getHistory = async (): Promise<TestResult[]> => {
  try {
    const data = await AsyncStorage.getItem(HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting history:', error);
    return [];
  }
};

/**
 * Clear all history
 */
export const clearHistory = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(HISTORY_KEY);
  } catch (error) {
    console.error('Error clearing history:', error);
    throw error;
  }
};

/**
 * Clear all data (last result + history)
 */
export const clearAllData = async (): Promise<void> => {
  try {
    await AsyncStorage.multiRemove([LAST_RESULT_KEY, HISTORY_KEY]);
  } catch (error) {
    console.error('Error clearing all data:', error);
    throw error;
  }
};
