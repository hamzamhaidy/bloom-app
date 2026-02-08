import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../utils/types';
import PrimaryButton from '../components/PrimaryButton';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { getLastResult } from '../utils/storage';
import { isOnboardingCompleted } from '../utils/profileStorage';

type Props = NativeStackScreenProps<RootStackParamList, 'Welcome'>;

const WelcomeScreen: React.FC<Props> = ({ navigation }) => {
  const [hasLastResult, setHasLastResult] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkOnboardingStatus();
  }, []);

  const checkOnboardingStatus = async () => {
    try {
      // Check if user has completed onboarding
      const completed = await isOnboardingCompleted();
      
      if (completed) {
        // Redirect to Home screen
        navigation.replace('Home');
        return;
      }

      // Check if there's a last result for first-time users
      const lastResult = await getLastResult();
      setHasLastResult(!!lastResult);
    } catch (error) {
      console.error('Error checking onboarding status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStartTest = () => {
    navigation.navigate('Test');
  };

  const handleViewLastResult = async () => {
    try {
      const lastResult = await getLastResult();
      if (lastResult) {
        navigation.navigate('Result', { result: lastResult });
      }
    } catch (error) {
      console.error('Error loading last result:', error);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.heroIconContainer}>
            <Image 
              source={require('../../assets/onbx7-98.webp')}
              style={styles.onboardingImage}
              resizeMode="contain"
            />
          </View>
          
          <Text style={styles.title}>Understand Your{'\n'}Social Style</Text>
          <Text style={styles.subtitle}>
            A quick self-assessment to explore your social preferences and better understand yourself.
          </Text>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Ionicons name="document-text-outline" size={20} color={colors.primary} />
            <Text style={styles.statText}>30 Questions</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="time-outline" size={20} color={colors.primary} />
            <Text style={styles.statText}>5-10 Min</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Ionicons name="shield-checkmark-outline" size={20} color={colors.primary} />
            <Text style={styles.statText}>Offline</Text>
          </View>
        </View>

        {/* Primary CTA */}
        <View style={styles.ctaSection}>
          <PrimaryButton
            title="Start Assessment"
            onPress={handleStartTest}
            style={styles.primaryButton}
          />
          
          {!loading && hasLastResult && (
            <TouchableOpacity 
              style={styles.secondaryCTA}
              onPress={handleViewLastResult}
              activeOpacity={0.7}
            >
              <Ionicons name="arrow-forward-circle-outline" size={20} color={colors.primary} />
              <Text style={styles.secondaryCTAText}>Continue from last result</Text>
            </TouchableOpacity>
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    minHeight: Dimensions.get('window').height - 100,
  },
  
  // Hero Section
  heroSection: {
    alignItems: 'center',
    width: '100%',
    marginBottom: spacing.lg,
  },
  heroIconContainer: {
    marginBottom: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  onboardingImage: {
    width: Math.min(Dimensions.get('window').width * 0.75, 320),
    height: Math.min(Dimensions.get('window').width * 0.65, 280),
    maxWidth: 320,
  },
  title: {
    fontSize: Math.min(typography.fontSize.xxxl, Dimensions.get('window').width * 0.08),
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.md,
    lineHeight: Math.min(typography.fontSize.xxxl, Dimensions.get('window').width * 0.08) * 1.2,
    maxWidth: '90%',
    width: '100%',
  },
  subtitle: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: typography.fontSize.md * typography.lineHeight.relaxed,
    paddingHorizontal: spacing.md,
    maxWidth: '90%',
    width: '100%',
  },
  
  // Stats Row
  statsRow: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.xl,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
    width: '100%',
    maxWidth: Math.min(Dimensions.get('window').width - spacing.lg * 2, 400),
    alignSelf: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.divider,
    marginHorizontal: spacing.sm,
  },
  statText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
    color: colors.textSecondary,
    textAlign: 'center',
  },

  // CTA Section
  ctaSection: {
    width: '100%',
    maxWidth: Math.min(Dimensions.get('window').width - spacing.lg * 2, 400),
    alignSelf: 'center',
    alignItems: 'center',
  },
  primaryButton: {
    marginBottom: spacing.md,
    width: '100%',
  },
  secondaryCTA: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  secondaryCTAText: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.medium,
    color: colors.primary,
  },
});

export default WelcomeScreen;
