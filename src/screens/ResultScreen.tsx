import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList, TestResult } from '../utils/types';
import SpectrumBar from '../components/SpectrumBar';
import DailyChallengeCard from '../components/DailyChallengeCard';
import PersonalitySwitchModal from '../components/PersonalitySwitchModal';
import ChallengeCompleteModal from '../components/ChallengeCompleteModal';
import NoChangeModal from '../components/NoChangeModal';
import HomeDiscoveryModal from '../components/HomeDiscoveryModal';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { getResultContent } from '../utils/scoring';
import { getChallengesForPersonality, Challenge } from '../constants/challenges';
import { 
  getDailyChallenge, 
  saveDailyChallenge, 
  completeDailyChallenge, 
  getStreak,
  resetDailyChallengeWithNew,
  DailyChallenge,
  isYesterdayChallenge,
  getNextSequentialChallenge,
  resetChallengeIndex,
} from '../utils/challengeStorage';
import { setBaselineResult, updateBaselineResult, isOnboardingCompleted, getBaselineResult } from '../utils/profileStorage';

type Props = NativeStackScreenProps<RootStackParamList, 'Result'>;

const ResultScreen: React.FC<Props> = ({ navigation, route }) => {
  const { result, fromHome } = route.params;
  const content = getResultContent(result);

  const [dailyChallenge, setDailyChallenge] = useState<DailyChallenge | null>(null);
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isFirstTime, setIsFirstTime] = useState(false);
  const [showSwitchModal, setShowSwitchModal] = useState(false);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [showNoChangeModal, setShowNoChangeModal] = useState(false);
  const [showHomeDiscovery, setShowHomeDiscovery] = useState(false);
  const [oldPersonality, setOldPersonality] = useState<{ label: string; color: string } | null>(null);

  useEffect(() => {
    initializeResult();
  }, []);

  // Show Home Discovery Modal after 3 seconds for first-time users
  useEffect(() => {
    if (isFirstTime && !loading) {
      const timer = setTimeout(() => {
        setShowHomeDiscovery(true);
      }, 3000); // 3 seconds delay

      return () => clearTimeout(timer);
    }
  }, [isFirstTime, loading]);

  const initializeResult = async () => {
    // Check if there's an existing baseline to determine if this is first-time
    const existingBaseline = await getBaselineResult();
    const isFirstTimeUser = !existingBaseline && !fromHome;
    setIsFirstTime(isFirstTimeUser);

    // If first time, save as baseline automatically
    if (isFirstTimeUser) {
      await setBaselineResult(result);
    }

    // Load daily challenge
    loadDailyChallenge();
  };

  const loadDailyChallenge = async () => {
    try {
      setLoading(true);
      
      // Get current streak
      const currentStreak = await getStreak();
      setStreak(currentStreak.current);

      // Check if there's already a challenge for today
      let existingChallenge = await getDailyChallenge();

      if (!existingChallenge) {
        // Generate new challenge based on personality (sequential, not random)
        const challenges = getChallengesForPersonality(result.extroPercent);
        const newChallenge = await getNextSequentialChallenge(challenges);
        await saveDailyChallenge(newChallenge);
        
        existingChallenge = {
          challenge: newChallenge,
          date: new Date().toISOString().split('T')[0],
          completed: false,
        };
      }

      setDailyChallenge(existingChallenge);
    } catch (error) {
      console.error('Error loading daily challenge:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleModalClose = () => {
    setShowSwitchModal(false);
    navigation.navigate('Home');
  };

  const handleCompleteChallenge = async () => {
    try {
      await completeDailyChallenge();
      
      // Update local state
      if (dailyChallenge) {
        setDailyChallenge({
          ...dailyChallenge,
          completed: true,
          completedAt: new Date().toISOString(),
        });
      }

      // Update streak display
      const updatedStreak = await getStreak();
      setStreak(updatedStreak.current);

      // Navigate to Home screen for better UX flow
      navigation.navigate('Home');
    } catch (error) {
      console.error('Error completing challenge:', error);
      Alert.alert('Error', 'Failed to mark challenge as complete. Please try again.');
    }
  };

  const handleStartJourney = () => {
    // Navigate to Home screen for first-time users
    navigation.replace('Home');
  };

  const handleUpdateBaseline = async () => {
    try {
      // Get old baseline for comparison
      const oldBaseline = await getBaselineResult();
      
      // Check if personality actually changed
      if (oldBaseline) {
        const oldContent = getResultContent(oldBaseline);
        const newContent = getResultContent(result);
        
        // Compare personalities - if same, don't update
        if (oldContent.title === newContent.title) {
          // Show custom modal instead of alert
          setShowNoChangeModal(true);
          return; // Exit without updating
        }
        
        // Personalities are different - proceed with update
        setOldPersonality({
          label: oldContent.title,
          color: oldContent.color,
        });
      }

      // Update baseline
      await updateBaselineResult(result);

      // Get first challenge for new personality
      const newChallenges = getChallengesForPersonality(result.extroPercent);
      if (newChallenges.length > 0) {
        // Reset challenge index and start from first challenge
        await resetChallengeIndex();
        await resetDailyChallengeWithNew(newChallenges[0]);
      }

      // Show premium modal
      setShowSwitchModal(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    }
  };

  const handleRetakeTest = () => {
    navigation.replace('Test');
  };

  const handleViewHistory = () => {
    navigation.navigate('History');
  };

  const handleGoHome = () => {
    navigation.navigate('Home');
  };

  const handleHomeDiscoveryGoHome = () => {
    setShowHomeDiscovery(false);
    navigation.replace('Home');
  };

  const handleHomeDiscoveryStay = () => {
    setShowHomeDiscovery(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.emoji}>🎯</Text>
            <Text style={styles.title}>Your Result</Text>
          </View>

          <View style={styles.resultCard}>
            <View style={[styles.labelBadge, { backgroundColor: content.color }]}>
              <Text style={styles.labelText}>{result.label}</Text>
            </View>

            <SpectrumBar percentage={result.extroPercent} />

            <Text style={styles.description}>{content.description}</Text>
          </View>

          {/* Premium Action Cards - Moved up for better UX */}
          <View style={styles.buttonContainer}>
            {isFirstTime ? (
              <>
                {/* First-time onboarding flow */}
                <Text style={styles.actionsSectionTitle}>What's Next?</Text>
                
                {/* Start Journey Card - Premium Gradient CTA */}
                <TouchableOpacity
                  onPress={handleStartJourney}
                  activeOpacity={0.85}
                  style={styles.primaryActionWrapper}
                >
                  <LinearGradient
                    colors={['#319795', '#2C7A7B', '#234E52']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.primaryActionCard}
                  >
                    <View style={styles.primaryActionContent}>
                      <View style={styles.primaryActionIconWrapper}>
                        <View style={styles.primaryActionIcon}>
                          <Ionicons name="rocket" size={28} color={colors.textInverse} />
                        </View>
                      </View>
                      <View style={styles.actionContent}>
                        <Text style={styles.primaryActionTitle}>Start My Growth Journey</Text>
                        <Text style={styles.primaryActionDescription}>
                          Begin daily challenges tailored for you
                        </Text>
                      </View>
                      <View style={styles.arrowIconWrapper}>
                        <Ionicons name="arrow-forward" size={22} color={colors.textInverse} />
                      </View>
                    </View>
                  </LinearGradient>
                </TouchableOpacity>

                {/* Retake Card */}
                <TouchableOpacity
                  style={styles.secondaryActionCard}
                  onPress={handleRetakeTest}
                  activeOpacity={0.7}
                >
                  <View style={[styles.actionIconContainer, styles.actionIconAccent]}>
                    <Ionicons name="refresh-outline" size={24} color={colors.accent} />
                  </View>
                  <View style={styles.actionContent}>
                    <Text style={styles.actionTitle}>Retake Assessment</Text>
                    <Text style={styles.actionDescription}>
                      Want to try again?
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
                </TouchableOpacity>
              </>
            ) : (
              <>
                {/* Retake flow */}
                <Text style={styles.actionsSectionTitle}>What Would You Like To Do?</Text>
                
                {/* Update Profile Card */}
                <TouchableOpacity
                  style={styles.secondaryActionCard}
                  onPress={handleUpdateBaseline}
                  activeOpacity={0.7}
                >
                  <View style={[styles.actionIconContainer, styles.actionIconPrimary]}>
                    <Ionicons name="person-outline" size={24} color={colors.primary} />
                  </View>
                  <View style={styles.actionContent}>
                    <Text style={styles.actionTitle}>Update My Profile</Text>
                    <Text style={styles.actionDescription}>
                      Use this as my new baseline
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
                </TouchableOpacity>

                {/* Back to Home Card */}
                <TouchableOpacity
                  style={styles.secondaryActionCard}
                  onPress={handleGoHome}
                  activeOpacity={0.7}
                >
                  <View style={[styles.actionIconContainer, styles.actionIconSuccess]}>
                    <Ionicons name="home-outline" size={24} color={colors.success} />
                  </View>
                  <View style={styles.actionContent}>
                    <Text style={styles.actionTitle}>Back to Home</Text>
                    <Text style={styles.actionDescription}>
                      Keep my current baseline
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
                </TouchableOpacity>

                {/* View History Card */}
                <TouchableOpacity
                  style={styles.secondaryActionCard}
                  onPress={handleViewHistory}
                  activeOpacity={0.7}
                >
                  <View style={[styles.actionIconContainer, styles.actionIconWarning]}>
                    <Ionicons name="time-outline" size={24} color={colors.warning} />
                  </View>
                  <View style={styles.actionContent}>
                    <Text style={styles.actionTitle}>View History</Text>
                    <Text style={styles.actionDescription}>
                      Compare all your results
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
                </TouchableOpacity>
              </>
            )}
          </View>

          {/* Daily Challenge Card */}
          {!loading && dailyChallenge && (
            <View style={styles.challengeCardContainer}>
              <DailyChallengeCard
                challenge={dailyChallenge.challenge}
                completed={dailyChallenge.completed}
                streak={streak}
                onComplete={handleCompleteChallenge}
                isGracePeriod={isYesterdayChallenge(dailyChallenge)}
              />
            </View>
          )}

          <View style={styles.tipsCard}>
            <Text style={styles.tipsTitle}>Tips for You:</Text>
            {content.tips.map((tip, index) => (
              <View key={index} style={styles.tipItem}>
                <Text style={styles.tipBullet}>•</Text>
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </View>

          <View style={styles.scoreDetails}>
            <Text style={styles.scoreDetailsTitle}>Score Breakdown</Text>
            <View style={styles.scoreRow}>
              <Text style={styles.scoreLabel}>Total Score:</Text>
              <Text style={styles.scoreValue}>
                {result.total} / {result.maxTotal}
              </Text>
            </View>
            <View style={styles.scoreRow}>
              <Text style={styles.scoreLabel}>Date:</Text>
              <Text style={styles.scoreValue}>
                {new Date(result.date).toLocaleDateString()}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Personality Switch Modal */}
      <PersonalitySwitchModal
        visible={showSwitchModal}
        onClose={handleModalClose}
        oldPersonality={oldPersonality?.label || 'Previous'}
        newPersonality={content.title}
        oldColor={oldPersonality?.color || colors.textSecondary}
        newColor={content.color}
      />

      {/* Challenge Complete Modal */}
      <ChallengeCompleteModal
        visible={showCompleteModal}
        onClose={() => setShowCompleteModal(false)}
        streak={streak}
      />

      {/* No Change Modal */}
      <NoChangeModal
        visible={showNoChangeModal}
        onClose={() => setShowNoChangeModal(false)}
        personalityLabel={content.title}
      />

      {/* Home Discovery Modal - Shows after 3 seconds for first-time users */}
      <HomeDiscoveryModal
        visible={showHomeDiscovery}
        onGoHome={handleHomeDiscoveryGoHome}
        onStayHere={handleHomeDiscoveryStay}
      />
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
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  emoji: {
    fontSize: 64,
    marginBottom: spacing.md,
  },
  title: {
    fontSize: typography.fontSize.xxl,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
  },
  resultCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  labelBadge: {
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    marginBottom: spacing.lg,
  },
  labelText: {
    fontSize: typography.fontSize.lg,
    fontFamily: typography.fontFamily.bold,
    color: colors.textInverse,
  },
  description: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    lineHeight: typography.fontSize.md * typography.lineHeight.relaxed,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  tipsCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  tipsTitle: {
    fontSize: typography.fontSize.lg,
    fontFamily: typography.fontFamily.semibold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  tipItem: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
    alignItems: 'flex-start',
  },
  tipBullet: {
    fontSize: typography.fontSize.lg,
    color: colors.primary,
    marginRight: spacing.sm,
    lineHeight: typography.fontSize.md * typography.lineHeight.relaxed,
  },
  tipText: {
    flex: 1,
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    lineHeight: typography.fontSize.md * typography.lineHeight.relaxed,
  },
  scoreDetails: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  scoreDetailsTitle: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.semibold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  scoreLabel: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
  },
  scoreValue: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.medium,
    color: colors.text,
  },
  // Challenge Card Container - Responsive
  challengeCardContainer: {
    width: '100%',
    maxWidth: 600, // Max width for larger screens
    alignSelf: 'center',
    marginVertical: spacing.md,
  },
  
  buttonContainer: {
    marginTop: spacing.lg,
  },
  actionsSectionTitle: {
    fontSize: typography.fontSize.lg,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    marginBottom: spacing.lg,
    letterSpacing: 0.3,
  },
  primaryActionWrapper: {
    marginBottom: spacing.lg,
    borderRadius: borderRadius.xl,
  },
  primaryActionCard: {
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    minHeight: 80,
  },
  primaryActionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  primaryActionIconWrapper: {
    marginRight: spacing.md,
  },
  primaryActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowIconWrapper: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  primaryActionTitle: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.bold,
    color: colors.textInverse,
    marginBottom: spacing.xs / 2,
    letterSpacing: 0.4,
  },
  primaryActionDescription: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: typography.fontSize.xs * 1.5,
  },
  secondaryActionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.border + '40',
  },
  actionIconContainer: {
    width: 48,
    height: 48,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  actionIconPrimary: {
    backgroundColor: colors.primary + '15',
  },
  actionIconAccent: {
    backgroundColor: colors.accent + '15',
  },
  actionIconSuccess: {
    backgroundColor: colors.success + '15',
  },
  actionIconWarning: {
    backgroundColor: colors.warning + '15',
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.semibold,
    color: colors.text,
    marginBottom: spacing.xs / 2,
  },
  actionDescription: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
  },
});

export default ResultScreen;
