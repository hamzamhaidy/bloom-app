import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { Challenge } from '../constants/challenges';

interface ChallengeTimelineProps {
  challenges: Challenge[];
  currentChallengeId?: string;
  onChallengePress?: (challenge: Challenge) => void;
}

const ChallengeTimeline: React.FC<ChallengeTimelineProps> = ({ 
  challenges, 
  currentChallengeId,
  onChallengePress,
}) => {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return colors.success;
      case 'medium':
        return colors.warning;
      case 'hard':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    return difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="map-outline" size={20} color={colors.primary} />
        <Text style={styles.headerTitle}>Your Growth Journey</Text>
      </View>
      <Text style={styles.subtitle}>
        All {challenges.length} challenges tailored for you
      </Text>

      {/* Timeline */}
      <ScrollView 
        style={styles.timeline}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true}
      >
        {challenges.map((challenge, index) => {
          const isCurrentChallenge = challenge.id === currentChallengeId;
          const isPast = false; // We'll enhance this later with history
          
          return (
            <View key={challenge.id} style={styles.timelineItem}>
              {/* Timeline Line */}
              {index < challenges.length - 1 && (
                <View style={styles.timelineLine} />
              )}
              
              {/* Timeline Dot */}
              <View style={[
                styles.timelineDot,
                isCurrentChallenge && styles.timelineDotActive,
                isPast && styles.timelineDotCompleted,
              ]}>
                {isPast ? (
                  <Ionicons name="checkmark" size={12} color={colors.surface} />
                ) : isCurrentChallenge ? (
                  <View style={styles.currentDotPulse} />
                ) : (
                  <View style={styles.futureDot} />
                )}
              </View>

              {/* Challenge Card */}
              <TouchableOpacity
                activeOpacity={0.7}
                disabled={false}
                onPress={() => {
                  console.log('Challenge pressed:', challenge.text);
                  if (onChallengePress) {
                    onChallengePress(challenge);
                  }
                }}
                style={[
                  styles.challengeCard,
                  isCurrentChallenge && styles.challengeCardActive,
                ]}
              >
                <View style={styles.challengeHeader}>
                  <Ionicons 
                    name={challenge.icon as any} 
                    size={20} 
                    color={isCurrentChallenge ? colors.primary : colors.textSecondary} 
                  />
                  <View style={styles.challengeInfo}>
                    <Text style={[
                      styles.challengeText,
                      isCurrentChallenge && styles.challengeTextActive,
                    ]} numberOfLines={2}>
                      {challenge.text}
                    </Text>
                    <View style={styles.challengeMeta}>
                      <View style={[
                        styles.difficultyBadge,
                        { backgroundColor: getDifficultyColor(challenge.difficulty) + '15' }
                      ]}>
                        <Text style={[
                          styles.difficultyText,
                          { color: getDifficultyColor(challenge.difficulty) }
                        ]}>
                          {getDifficultyLabel(challenge.difficulty)}
                        </Text>
                      </View>
                      {challenge.category && (
                        <Text style={styles.categoryText}>• {challenge.category}</Text>
                      )}
                    </View>
                  </View>
                </View>

                {isCurrentChallenge && (
                  <View style={styles.todayBadge}>
                    <Ionicons name="today-outline" size={12} color={colors.primary} />
                    <Text style={styles.todayText}>Today's Challenge</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          );
        })}
      </ScrollView>

      {/* Footer Info */}
      <View style={styles.footer}>
        <Ionicons name="information-circle-outline" size={16} color={colors.textTertiary} />
        <Text style={styles.footerText}>
          Tap any challenge to see benefits and motivation • Complete today's to unlock the next
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
    gap: spacing.xs,
  },
  headerTitle: {
    fontSize: typography.fontSize.lg,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
  },
  subtitle: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },

  // Timeline
  timeline: {
    maxHeight: 400,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: spacing.md,
    position: 'relative',
  },
  
  // Timeline Line & Dots
  timelineLine: {
    position: 'absolute',
    left: 11,
    top: 24,
    bottom: -spacing.md,
    width: 2,
    backgroundColor: colors.divider,
  },
  timelineDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 2,
    borderColor: colors.divider,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
    zIndex: 1,
  },
  timelineDotActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  timelineDotCompleted: {
    borderColor: colors.success,
    backgroundColor: colors.success,
  },
  currentDotPulse: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.surface,
  },
  futureDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.divider,
  },

  // Challenge Card
  challengeCard: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  challengeCardActive: {
    backgroundColor: colors.primary + '08',
    borderColor: colors.primary + '30',
  },
  challengeHeader: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  challengeInfo: {
    flex: 1,
  },
  challengeText: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.medium,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  challengeTextActive: {
    color: colors.primary,
  },
  challengeMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexWrap: 'wrap',
  },
  
  // Difficulty Badge
  difficultyBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  difficultyText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.semibold,
  },
  categoryText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    color: colors.textTertiary,
  },

  // Today Badge
  todayBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.primary + '20',
  },
  todayText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.semibold,
    color: colors.primary,
  },

  // Footer
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  footerText: {
    flex: 1,
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    color: colors.textTertiary,
    fontStyle: 'italic',
  },
});

export default React.memo(ChallengeTimeline);
