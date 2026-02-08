import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../utils/types';
import DailyChallengeCard from '../components/DailyChallengeCard';
import ChallengeTimeline from '../components/ChallengeTimeline';
import ChallengeCompleteModal from '../components/ChallengeCompleteModal';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { getBaselineResult } from '../utils/profileStorage';
import { getChallengesForPersonality, Challenge } from '../constants/challenges';
import { 
  getDailyChallenge, 
  saveDailyChallenge, 
  completeDailyChallenge, 
  getStreak,
  DailyChallenge,
  resetDailyChallengeWithNew,
  isYesterdayChallenge,
  getNextSequentialChallenge,
} from '../utils/challengeStorage';
import { getResultContent } from '../utils/scoring';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const [personalityLabel, setPersonalityLabel] = useState<string>('');
  const [dailyChallenge, setDailyChallenge] = useState<DailyChallenge | null>(null);
  const [allChallenges, setAllChallenges] = useState<Challenge[]>([]);
  const [streak, setStreak] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showCompleteModal, setShowCompleteModal] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      setLoading(true);
      
      // Get baseline result
      const baselineResult = await getBaselineResult();
      
      if (!baselineResult) {
        // No baseline - redirect to welcome (shouldn't happen)
        navigation.replace('Welcome');
        return;
      }

      // Set personality label
      const content = getResultContent(baselineResult);
      setPersonalityLabel(content.title);

      // Get all challenges for this personality type
      const challenges = getChallengesForPersonality(baselineResult.extroPercent);
      setAllChallenges(challenges);

      // Get current streak
      const currentStreak = await getStreak();
      setStreak(currentStreak.current);

      // Load or generate daily challenge
      let existingChallenge = await getDailyChallenge();

      if (!existingChallenge) {
        // Generate new challenge based on baseline personality (sequential, not random)
        const challenges = getChallengesForPersonality(baselineResult.extroPercent);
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
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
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

      // Update streak
      const updatedStreak = await getStreak();
      setStreak(updatedStreak.current);

      // Show custom completion modal
      setShowCompleteModal(true);
    } catch (error) {
      console.error('Error completing challenge:', error);
      Alert.alert('Error', 'Failed to mark challenge as complete. Please try again.');
    }
  };

  const handleViewResult = async () => {
    const baselineResult = await getBaselineResult();
    if (baselineResult) {
      navigation.navigate('Result', { result: baselineResult, fromHome: true });
    }
  };

  const handleViewHistory = () => {
    navigation.navigate('History');
  };

  const handleAbout = () => {
    navigation.navigate('About');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.textContainer}>
              <Text style={styles.greeting}>Welcome Back! 👋</Text>
              <Text 
                style={styles.personalityLabel} 
                numberOfLines={2}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
              >
                You're a {personalityLabel}
              </Text>
            </View>
            <TouchableOpacity
              style={styles.profileButton}
              onPress={handleViewResult}
              activeOpacity={0.7}
            >
              <Ionicons name="person-circle-outline" size={36} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Daily Challenge Section */}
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

        {/* Challenge Timeline - Show all available challenges */}
        {!loading && allChallenges.length > 0 && (
          <View style={styles.challengeCardContainer}>
            <ChallengeTimeline 
              challenges={allChallenges}
              currentChallengeId={dailyChallenge?.challenge.id}
            />
          </View>
        )}

        {/* Quick Stats */}
        <View style={styles.statsCard}>
          <Text style={styles.statsTitle}>Your Progress</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <Ionicons name="flame" size={24} color={colors.accent} />
              </View>
              <Text style={styles.statValue}>{streak}</Text>
              <Text style={styles.statLabel}>Day Streak</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <Ionicons name="trophy" size={24} color={colors.warning} />
              </View>
              <Text style={styles.statValue}>
                {dailyChallenge?.completed ? '1' : '0'}
              </Text>
              <Text style={styles.statLabel}>Today</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <View style={styles.statIconContainer}>
                <Ionicons name="trending-up" size={24} color={colors.success} />
              </View>
              <Text style={styles.statValue}>Growth</Text>
              <Text style={styles.statLabel}>Mode</Text>
            </View>
          </View>
        </View>

        {/* Motivational Quote */}
        <View style={styles.quoteCard}>
          <Ionicons name="bulb-outline" size={20} color={colors.primary} />
          <Text style={styles.quoteText}>
            "Growth happens one small step at a time."
          </Text>
        </View>

        {/* Premium Action Cards */}
        <View style={styles.actionsSection}>
          <Text style={styles.actionsSectionTitle}>Quick Actions</Text>
          
          {/* View Result Card */}
          <TouchableOpacity
            style={styles.premiumActionCard}
            onPress={handleViewResult}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIconContainer, styles.actionIconPrimary]}>
              <Ionicons name="analytics-outline" size={24} color={colors.primary} />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>View My Full Result</Text>
              <Text style={styles.actionDescription}>
                See detailed personality insights
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
          </TouchableOpacity>

          {/* Retake Assessment Card */}
          <TouchableOpacity
            style={styles.premiumActionCard}
            onPress={() => navigation.navigate('Test')}
            activeOpacity={0.7}
          >
            <View style={[styles.actionIconContainer, styles.actionIconAccent]}>
              <Ionicons name="refresh-outline" size={24} color={colors.accent} />
            </View>
            <View style={styles.actionContent}>
              <Text style={styles.actionTitle}>Retake Assessment</Text>
              <Text style={styles.actionDescription}>
                Update your personality profile
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textTertiary} />
          </TouchableOpacity>
        </View>

        {/* Premium Bottom Navigation */}
        <View style={styles.bottomSection}>
          <Text style={styles.bottomSectionTitle}>Explore More</Text>
            
          <View style={styles.bottomNavContainer}>
            {/* History Card */}
            <TouchableOpacity 
              style={styles.navCard} 
              onPress={handleViewHistory}
              activeOpacity={0.7}
            >
              <LinearGradient
                colors={['#f0f9ff', '#e0f2fe']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.navCardGradient}
              >
                <View style={styles.navIconContainer}>
                  <Ionicons name="time" size={28} color={colors.primary} />
                </View>
                <View style={styles.navCardContent}>
                  <Text style={styles.navCardTitle}>History</Text>
                  <Text style={styles.navCardSubtitle}>View your journey</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
              </LinearGradient>
            </TouchableOpacity>

            {/* About Card */}
            <TouchableOpacity 
              style={styles.navCard} 
              onPress={handleAbout}
              activeOpacity={0.7}
            >
              <LinearGradient
                colors={['#fff4f0', '#ffe8dd']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.navCardGradient}
              >
                <View style={[styles.navIconContainer, { backgroundColor: colors.accent + '15' }]}>
                  <Ionicons name="information-circle" size={28} color={colors.accent} />
                </View>
                <View style={styles.navCardContent}>
                  <Text style={styles.navCardTitle}>About</Text>
                  <Text style={styles.navCardSubtitle}>Learn more</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Footer Text */}
          <Text style={styles.footerText}>
            Your daily growth companion 🌱
          </Text>
        </View>
      </ScrollView>

      {/* Challenge Complete Modal */}
      <ChallengeCompleteModal
        visible={showCompleteModal}
        onClose={() => setShowCompleteModal(false)}
        streak={streak}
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
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  
  // Header - Responsive layout that ensures icon is always visible
  header: {
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  textContainer: {
    flex: 1,
    marginRight: spacing.md,
    minWidth: 0, // Critical: allows text to shrink below content size
  },
  greeting: {
    fontSize: typography.fontSize.lg,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  personalityLabel: {
    fontSize: typography.fontSize.xxl,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    flexWrap: 'wrap',
  },
  profileButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0, // Critical: prevents icon from shrinking
    flexGrow: 0,   // Critical: prevents icon from growing
  },
  
  // Challenge Card Container - Responsive
  challengeCardContainer: {
    width: '100%',
    maxWidth: 600, // Max width for larger screens
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
  },
  
  // Stats Card
  statsCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statsTitle: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.semibold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statIconContainer: {
    marginBottom: spacing.xs,
  },
  statValue: {
    fontSize: typography.fontSize.xl,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
    color: colors.textSecondary,
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.divider,
    marginHorizontal: spacing.sm,
  },
  
  // Quote Card
  quoteCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary + '10',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  quoteText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.medium,
    color: colors.primary,
    fontStyle: 'italic',
  },
  
  // Premium Actions Section
  actionsSection: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.xl,
  },
  actionsSectionTitle: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.semibold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  premiumActionCard: {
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
  
  // Premium Bottom Section
  bottomSection: {
    marginTop: spacing.xxl,
    marginBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  bottomSectionTitle: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.semibold,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  bottomNavContainer: {
    gap: spacing.md,
  },
  navCard: {
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  navCardGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  navIconContainer: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navCardContent: {
    flex: 1,
  },
  navCardTitle: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    marginBottom: 4,
  },
  navCardSubtitle: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
  },
  footerText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xl,
    opacity: 0.7,
  },
});

export default HomeScreen;
