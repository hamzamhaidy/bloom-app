import AsyncStorage from '@react-native-async-storage/async-storage';
import { TestResult } from './types';

const USER_PROFILE_KEY = '@user_profile';

export interface UserProfile {
  baselineResult: TestResult | null; // The user's primary personality result
  onboardingCompleted: boolean; // Whether they've completed the initial test
  onboardingViewed: boolean; // Whether they've seen the onboarding screens
  createdAt: string;
  lastUpdated: string;
}

// Initialize or get user profile
export const getUserProfile = async (): Promise<UserProfile> => {
  try {
    const data = await AsyncStorage.getItem(USER_PROFILE_KEY);
    if (data) {
      return JSON.parse(data);
    }
    
    // Return default profile for new users
    return {
      baselineResult: null,
      onboardingCompleted: false,
      onboardingViewed: false,
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
    };
  } catch (error) {
    console.error('Error getting user profile:', error);
    return {
      baselineResult: null,
      onboardingCompleted: false,
      onboardingViewed: false,
      createdAt: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
    };
  }
};

// Save baseline result and mark onboarding as complete
export const setBaselineResult = async (result: TestResult): Promise<void> => {
  try {
    const profile = await getUserProfile();
    const updatedProfile: UserProfile = {
      ...profile,
      baselineResult: result,
      onboardingCompleted: true,
      lastUpdated: new Date().toISOString(),
    };
    await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(updatedProfile));
  } catch (error) {
    console.error('Error setting baseline result:', error);
  }
};

// Update baseline result (when user chooses to update from a retake)
export const updateBaselineResult = async (result: TestResult): Promise<void> => {
  try {
    const profile = await getUserProfile();
    const updatedProfile: UserProfile = {
      ...profile,
      baselineResult: result,
      lastUpdated: new Date().toISOString(),
    };
    await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(updatedProfile));
  } catch (error) {
    console.error('Error updating baseline result:', error);
  }
};

// Check if onboarding is completed
export const isOnboardingCompleted = async (): Promise<boolean> => {
  try {
    const profile = await getUserProfile();
    return profile.onboardingCompleted;
  } catch (error) {
    console.error('Error checking onboarding status:', error);
    return false;
  }
};

// Get baseline result
export const getBaselineResult = async (): Promise<TestResult | null> => {
  try {
    const profile = await getUserProfile();
    return profile.baselineResult;
  } catch (error) {
    console.error('Error getting baseline result:', error);
    return null;
  }
};

// Mark onboarding screens as viewed
export const markOnboardingViewed = async (): Promise<void> => {
  try {
    const profile = await getUserProfile();
    const updatedProfile: UserProfile = {
      ...profile,
      onboardingViewed: true,
      lastUpdated: new Date().toISOString(),
    };
    await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(updatedProfile));
  } catch (error) {
    console.error('Error marking onboarding viewed:', error);
  }
};

// Check if onboarding screens have been viewed
export const hasViewedOnboarding = async (): Promise<boolean> => {
  try {
    const profile = await getUserProfile();
    return profile.onboardingViewed;
  } catch (error) {
    console.error('Error checking onboarding viewed status:', error);
    return false;
  }
};

// Reset profile (for testing or user request)
export const resetUserProfile = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(USER_PROFILE_KEY);
  } catch (error) {
    console.error('Error resetting user profile:', error);
  }
};
