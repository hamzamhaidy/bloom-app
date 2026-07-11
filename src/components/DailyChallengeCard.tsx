import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Challenge } from '../constants/challenges';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { typography } from '../theme/typography';

interface DailyChallengeCardProps {
  challenge: Challenge;
  completed: boolean;
  streak: number;
  onComplete: () => void;
  isGracePeriod?: boolean; // Optional for backward compatibility
}

const DailyChallengeCard: React.FC<DailyChallengeCardProps> = ({
  challenge,
  completed,
  streak,
  onComplete,
  isGracePeriod = false,
}) => {
  const [scaleAnim] = useState(new Animated.Value(1));

  const handlePress = () => {
    if (completed) return;

    // Bounce animation
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();

    onComplete();
  };

  const getDifficultyColor = () => {
    switch (challenge.difficulty) {
      case 'easy':
        return colors.success;
      case 'medium':
        return colors.warning;
      case 'hard':
        return colors.accent;
      default:
        return colors.primary;
    }
  };

  return (
    <Animated.View style={[styles.container, { transform: [{ scale: scaleAnim }] }]}>
      {/* Grace Period Badge */}
      {isGracePeriod && !completed && (
        <View style={styles.gracePeriodBanner}>
          <Ionicons name="time" size={16} color={colors.warning} />
          <Text style={styles.gracePeriodText}>Last Chance! Complete before noon</Text>
        </View>
      )}
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.iconBadge}>
            <Ionicons name="trophy" size={16} color={colors.warning} />
          </View>
          <Text style={styles.title}>{isGracePeriod ? "Yesterday's Growth Challenge" : "Today's Growth Challenge"}</Text>
        </View>
        
        {streak > 0 && (
          <View style={styles.streakBadge}>
            <Ionicons name="flame" size={16} color={colors.accent} />
            <Text style={styles.streakText}>{streak}</Text>
          </View>
        )}
      </View>

      {/* Challenge Content */}
      <View style={styles.content}>
        <View style={styles.challengeHeader}>
          <View style={[styles.challengeIcon, { backgroundColor: getDifficultyColor() + '15' }]}>
            <Ionicons 
              name={challenge.icon as any} 
              size={32} 
              color={getDifficultyColor()} 
            />
          </View>
          <View style={styles.challengeMeta}>
            <Text style={styles.category}>{challenge.category}</Text>
            <View style={[styles.difficultyBadge, { backgroundColor: getDifficultyColor() + '20' }]}>
              <Text style={[styles.difficultyText, { color: getDifficultyColor() }]}>
                {challenge.difficulty.toUpperCase()}
              </Text>
            </View>
          </View>
        </View>

        <Text style={styles.challengeText}>{challenge.text}</Text>
      </View>

      {/* Action Button */}
      <TouchableOpacity
        style={[
          styles.button,
          completed && styles.buttonCompleted,
        ]}
        onPress={handlePress}
        disabled={completed}
        activeOpacity={0.8}
      >
        {completed ? (
          <>
            <Ionicons name="checkmark-circle" size={24} color={colors.success} />
            <Text style={styles.buttonTextCompleted}>Completed! 🎉</Text>
          </>
        ) : (
          <>
            <Ionicons name="checkmark-circle-outline" size={24} color={colors.primary} />
            <Text style={styles.buttonText}>Mark as Complete</Text>
          </>
        )}
      </TouchableOpacity>

      {/* Motivational Footer */}
      {!completed && (
        <View style={styles.footer}>
          <Ionicons name="leaf-outline" size={14} color={colors.textTertiary} />
          <Text style={styles.footerText}>Small steps lead to big growth</Text>
        </View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    marginVertical: spacing.md,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 5,
    borderWidth: 2,
    borderColor: colors.primary + '20',
  },
  gracePeriodBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.warning + '15',
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.md,
    marginBottom: spacing.md,
    gap: spacing.xs,
    borderLeftWidth: 3,
    borderLeftColor: colors.warning,
  },
  gracePeriodText: {
    flex: 1,
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.semibold,
    color: colors.warning,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  iconBadge: {
    width: 28,
    height: 28,
    borderRadius: borderRadius.full,
    backgroundColor: colors.warning + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.semibold,
    color: colors.text,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent + '15',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.full,
    gap: 4,
  },
  streakText: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.bold,
    color: colors.accent,
  },
  content: {
    marginBottom: spacing.lg,
  },
  challengeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    gap: spacing.md,
  },
  challengeIcon: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  challengeMeta: {
    flex: 1,
    gap: spacing.xs,
  },
  category: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  difficultyBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  difficultyText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.bold,
    letterSpacing: 0.5,
  },
  challengeText: {
    fontSize: typography.fontSize.lg,
    fontFamily: typography.fontFamily.semibold,
    color: colors.text,
    lineHeight: typography.fontSize.lg * typography.lineHeight.relaxed,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    gap: spacing.xs,
  },
  buttonCompleted: {
    backgroundColor: colors.success + '20',
  },
  buttonText: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.semibold,
    color: colors.textInverse,
  },
  buttonTextCompleted: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.semibold,
    color: colors.success,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  footerText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
    color: colors.textTertiary,
    fontStyle: 'italic',
  },
});

export default React.memo(DailyChallengeCard);
