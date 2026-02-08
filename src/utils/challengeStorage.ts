import AsyncStorage from '@react-native-async-storage/async-storage';
import { Challenge } from '../constants/challenges';

const DAILY_CHALLENGE_KEY = '@daily_challenge';
const CHALLENGE_HISTORY_KEY = '@challenge_history';
const STREAK_KEY = '@challenge_streak';
const LAST_COMPLETED_DATE_KEY = '@last_completed_date';
const CHALLENGE_INDEX_KEY = '@challenge_index';

export interface DailyChallenge {
  challenge: Challenge;
  date: string; // ISO date string
  completed: boolean;
  completedAt?: string;
}

export interface ChallengeStreak {
  current: number;
  longest: number;
  lastCompletedDate: string;
}

// Get today's date in YYYY-MM-DD format
const getTodayDate = (): string => {
  return new Date().toISOString().split('T')[0];
};

// Get yesterday's date in YYYY-MM-DD format
const getYesterdayDate = (): string => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return yesterday.toISOString().split('T')[0];
};

// Check if we're in grace period (before noon today)
const isInGracePeriod = (): boolean => {
  const now = new Date();
  const currentHour = now.getHours();
  return currentHour < 12; // Before noon
};

// Check if two dates are consecutive
const areConsecutiveDays = (date1: string, date2: string): boolean => {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays === 1;
};

// Save today's challenge
export const saveDailyChallenge = async (challenge: Challenge): Promise<void> => {
  try {
    const dailyChallenge: DailyChallenge = {
      challenge,
      date: getTodayDate(),
      completed: false,
    };
    await AsyncStorage.setItem(DAILY_CHALLENGE_KEY, JSON.stringify(dailyChallenge));
  } catch (error) {
    console.error('Error saving daily challenge:', error);
  }
};

// Get today's challenge (with grace period support)
export const getDailyChallenge = async (): Promise<DailyChallenge | null> => {
  try {
    const data = await AsyncStorage.getItem(DAILY_CHALLENGE_KEY);
    if (!data) return null;
    
    const dailyChallenge: DailyChallenge = JSON.parse(data);
    const today = getTodayDate();
    const yesterday = getYesterdayDate();
    
    // Check if it's today's challenge
    if (dailyChallenge.date === today) {
      return dailyChallenge;
    }
    
    // GRACE PERIOD: Allow yesterday's challenge until noon today
    if (dailyChallenge.date === yesterday && isInGracePeriod()) {
      return dailyChallenge; // Still available!
    }
    
    // Challenge expired - generate new one
    return null;
  } catch (error) {
    console.error('Error getting daily challenge:', error);
    return null;
  }
};

// Mark challenge as completed
export const completeDailyChallenge = async (): Promise<void> => {
  try {
    const dailyChallenge = await getDailyChallenge();
    if (!dailyChallenge) return;
    
    dailyChallenge.completed = true;
    dailyChallenge.completedAt = new Date().toISOString();
    
    await AsyncStorage.setItem(DAILY_CHALLENGE_KEY, JSON.stringify(dailyChallenge));
    
    // Update streak
    await updateStreak();
    
    // Add to history
    await addToHistory(dailyChallenge);
    
    // Increment challenge index for next day
    await incrementChallengeIndex();
  } catch (error) {
    console.error('Error completing challenge:', error);
  }
};

// Update streak counter
const updateStreak = async (): Promise<void> => {
  try {
    const streakData = await AsyncStorage.getItem(STREAK_KEY);
    const today = getTodayDate();
    
    let streak: ChallengeStreak;
    
    if (!streakData) {
      // First completion ever
      streak = {
        current: 1,
        longest: 1,
        lastCompletedDate: today,
      };
    } else {
      streak = JSON.parse(streakData);
      
      if (streak.lastCompletedDate === today) {
        // Already completed today, don't update
        return;
      }
      
      if (areConsecutiveDays(streak.lastCompletedDate, today)) {
        // Consecutive day, increment streak
        streak.current += 1;
        streak.longest = Math.max(streak.longest, streak.current);
      } else {
        // Streak broken, reset to 1
        streak.current = 1;
      }
      
      streak.lastCompletedDate = today;
    }
    
    await AsyncStorage.setItem(STREAK_KEY, JSON.stringify(streak));
  } catch (error) {
    console.error('Error updating streak:', error);
  }
};

export const resetStreak = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(STREAK_KEY);
  } catch (error) {
    console.error('Error resetting streak:', error);
  }
};

// Reset daily challenge with a new challenge (for personality switch)
export const resetDailyChallengeWithNew = async (newChallenge: Challenge): Promise<void> => {
  try {
    const dailyChallenge: DailyChallenge = {
      challenge: newChallenge,
      date: new Date().toISOString().split('T')[0],
      completed: false,
    };
    await AsyncStorage.setItem(DAILY_CHALLENGE_KEY, JSON.stringify(dailyChallenge));
  } catch (error) {
    console.error('Error resetting daily challenge:', error);
  }
};

// Get current streak
export const getStreak = async (): Promise<ChallengeStreak> => {
  try {
    const data = await AsyncStorage.getItem(STREAK_KEY);
    if (!data) {
      return { current: 0, longest: 0, lastCompletedDate: '' };
    }
    
    const streak: ChallengeStreak = JSON.parse(data);
    
    // Check if streak is still valid (completed yesterday or today)
    const today = getTodayDate();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];
    
    if (streak.lastCompletedDate !== today && streak.lastCompletedDate !== yesterdayStr) {
      // Streak broken
      streak.current = 0;
    }
    
    return streak;
  } catch (error) {
    console.error('Error getting streak:', error);
    return { current: 0, longest: 0, lastCompletedDate: '' };
  }
};

// Add to history
const addToHistory = async (dailyChallenge: DailyChallenge): Promise<void> => {
  try {
    const historyData = await AsyncStorage.getItem(CHALLENGE_HISTORY_KEY);
    const history: DailyChallenge[] = historyData ? JSON.parse(historyData) : [];
    
    // Add to beginning of array
    history.unshift(dailyChallenge);
    
    // Keep only last 30 days
    const recentHistory = history.slice(0, 30);
    
    await AsyncStorage.setItem(CHALLENGE_HISTORY_KEY, JSON.stringify(recentHistory));
  } catch (error) {
    console.error('Error adding to history:', error);
  }
};

// Get challenge history
export const getChallengeHistory = async (): Promise<DailyChallenge[]> => {
  try {
    const data = await AsyncStorage.getItem(CHALLENGE_HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error getting history:', error);
    return [];
  }
};

// Check if challenge is from yesterday (grace period)
export const isYesterdayChallenge = (challenge: DailyChallenge): boolean => {
  return challenge.date === getYesterdayDate();
};

// Get current challenge index
const getChallengeIndex = async (): Promise<number> => {
  try {
    const data = await AsyncStorage.getItem(CHALLENGE_INDEX_KEY);
    return data ? parseInt(data, 10) : 0; // Start at 0 for new users
  } catch (error) {
    console.error('Error getting challenge index:', error);
    return 0;
  }
};

// Increment challenge index
const incrementChallengeIndex = async (): Promise<void> => {
  try {
    const currentIndex = await getChallengeIndex();
    await AsyncStorage.setItem(CHALLENGE_INDEX_KEY, (currentIndex + 1).toString());
  } catch (error) {
    console.error('Error incrementing challenge index:', error);
  }
};

// Get next challenge in sequence (for new daily challenge)
export const getNextSequentialChallenge = async (challenges: Challenge[]): Promise<Challenge> => {
  try {
    const currentIndex = await getChallengeIndex();
    
    // If we've completed all challenges, loop back to start
    const nextIndex = currentIndex % challenges.length;
    
    return challenges[nextIndex];
  } catch (error) {
    console.error('Error getting next sequential challenge:', error);
    return challenges[0]; // Fallback to first challenge
  }
};

// Reset challenge index (for personality switch)
export const resetChallengeIndex = async (): Promise<void> => {
  try {
    await AsyncStorage.setItem(CHALLENGE_INDEX_KEY, '0');
  } catch (error) {
    console.error('Error resetting challenge index:', error);
  }
};
