import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView, TouchableOpacity, Image, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList, Answer } from '../utils/types';
import { questions } from '../constants/questions';
import AnswerOptionCard from '../components/AnswerOptionCard';
import PrimaryButton from '../components/PrimaryButton';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { calculateScore } from '../utils/scoring';
import { saveLastResult, addToHistory } from '../utils/storage';
import { getBaselineResult } from '../utils/profileStorage';

type Props = NativeStackScreenProps<RootStackParamList, 'Test'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const likertOptions = [
  { label: 'Strongly Disagree', value: 1 },
  { label: 'Disagree', value: 2 },
  { label: 'Neutral', value: 3 },
  { label: 'Agree', value: 4 },
  { label: 'Strongly Agree', value: 5 },
];

const TestScreen: React.FC<Props> = ({ navigation }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [selectedValue, setSelectedValue] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentQuestion = questions[currentQuestionIndex];
  const totalQuestions = questions.length;
  const isFirstQuestion = currentQuestionIndex === 0;
  const isLastQuestion = currentQuestionIndex === totalQuestions - 1;

  // Load previously selected answer when going back
  React.useEffect(() => {
    const existingAnswer = answers.find(
      (a) => a.questionId === currentQuestion.id
    );
    setSelectedValue(existingAnswer?.value || null);
  }, [currentQuestionIndex, currentQuestion.id, answers]);

  const handleSelectAnswer = (value: number) => {
    setSelectedValue(value);
  };

  const handleNext = () => {
    if (selectedValue === null) return;

    // Save the answer
    const newAnswers = answers.filter((a) => a.questionId !== currentQuestion.id);
    newAnswers.push({
      questionId: currentQuestion.id,
      value: selectedValue,
    });
    setAnswers(newAnswers);

    if (isLastQuestion) {
      handleSubmitTest(newAnswers);
    } else {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedValue(null);
    }
  };

  const handleBack = () => {
    if (!isFirstQuestion) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmitTest = async (finalAnswers: Answer[]) => {
    try {
      setIsSubmitting(true);
      const result = calculateScore(questions, finalAnswers);
      
      // Save result
      await saveLastResult(result);
      await addToHistory(result);
      
      // Navigate to result screen
      navigation.replace('Result', { result });
    } catch (error) {
      console.error('Error submitting test:', error);
      Alert.alert('Error', 'Failed to save your results. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExitTest = async () => {
    Alert.alert(
      'Exit Test?',
      'Are you sure you want to exit? Your progress will be lost.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Exit',
          style: 'destructive',
          onPress: async () => {
            // Check if user has baseline - if yes go to Home, otherwise to Welcome
            const baseline = await getBaselineResult();
            if (baseline) {
              navigation.replace('Home');
            } else {
              navigation.replace('Welcome');
            }
          },
        },
      ]
    );
  };

  const progress = ((currentQuestionIndex + 1) / totalQuestions) * 100;

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Header Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity 
          style={styles.exitButton}
          onPress={handleExitTest}
          activeOpacity={0.7}
        >
          <Ionicons name="close" size={24} color={colors.textSecondary} />
        </TouchableOpacity>
        
        <View style={styles.progressInfo}>
          <Text style={styles.progressText}>
            {currentQuestionIndex + 1} of {totalQuestions}
          </Text>
        </View>
        
        <View style={styles.placeholder} />
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
        </View>
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Question Card */}
        <View style={styles.questionCard}>
          {/* Mascot Image - Top Right */}
          <View style={styles.mascotContainer}>
            <Image
              source={require('../../assets/onb/QSA.webp')}
              style={styles.mascotImage}
              resizeMode="contain"
            />
          </View>

          {/* Question Number Badge */}
          <View style={styles.questionBadge}>
            <View style={styles.badgeIconContainer}>
              <Ionicons name="bulb-outline" size={16} color={colors.primary} />
            </View>
            <Text style={styles.badgeText}>Question {currentQuestionIndex + 1}</Text>
          </View>

          {/* Category Tag */}
          {currentQuestion.category && (
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{currentQuestion.category}</Text>
            </View>
          )}

          {/* Question Text */}
          <Text style={styles.questionText}>{currentQuestion.text}</Text>
        </View>

        {/* Answer Options */}
        <View style={styles.optionsSection}>
          <Text style={styles.optionsLabel}>How do you feel about this?</Text>
          
          <View style={styles.optionsContainer}>
            {likertOptions.map((option, index) => (
              <AnswerOptionCard
                key={option.value}
                label={option.label}
                value={option.value}
                selected={selectedValue === option.value}
                onPress={handleSelectAnswer}
              />
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Navigation Footer */}
      <View style={styles.footer}>
        <View style={styles.navigationContainer}>
          {!isFirstQuestion ? (
            <TouchableOpacity 
              style={styles.backButton}
              onPress={handleBack}
              activeOpacity={0.7}
            >
              <Ionicons name="chevron-back" size={20} color={colors.primary} />
              <Text style={styles.backButtonText}>Back</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.backButton} />
          )}

          <PrimaryButton
            title={isLastQuestion ? '🎉 Finish' : 'Continue'}
            onPress={handleNext}
            disabled={selectedValue === null}
            loading={isSubmitting}
            style={styles.nextButton}
          />

          {!isLastQuestion && (
            <TouchableOpacity 
              style={styles.skipButton}
              onPress={handleNext}
              disabled={selectedValue === null}
              activeOpacity={0.7}
            >
              <Ionicons 
                name="chevron-forward" 
                size={20} 
                color={selectedValue === null ? colors.textTertiary : colors.primary} 
              />
            </TouchableOpacity>
          )}
          {isLastQuestion && <View style={styles.skipButton} />}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  
  // Top Bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  exitButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
  },
  progressInfo: {
    flex: 1,
    alignItems: 'center',
  },
  progressText: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.semibold,
    color: colors.primary,
  },
  placeholder: {
    width: 40,
  },
  
  // Progress Bar
  progressBarContainer: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  progressBarBg: {
    height: 6,
    backgroundColor: colors.divider,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: borderRadius.full,
  },
  
  // Content
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: Math.min(spacing.xl, SCREEN_WIDTH * 0.1),
    paddingBottom: spacing.xxxl,
  },
  
  // Question Card
  questionCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    marginBottom: spacing.xl,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    position: 'relative',
    overflow: 'visible',
  },
  mascotContainer: {
    position: 'absolute',
    top: Math.min(-28, -(SCREEN_WIDTH * 0.07)),
    right: spacing.md,
    width: Math.min(56, SCREEN_WIDTH * 0.14),
    height: Math.min(56, SCREEN_WIDTH * 0.14),
    zIndex: 10,
  },
  mascotImage: {
    width: '100%',
    height: '100%',
  },
  questionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    gap: spacing.xs,
  },
  badgeIconContainer: {
    width: 28,
    height: 28,
    borderRadius: borderRadius.full,
    backgroundColor: colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.semibold,
    color: colors.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    backgroundColor: colors.background,
    borderRadius: borderRadius.full,
    marginBottom: spacing.md,
  },
  categoryText: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  questionText: {
    fontSize: typography.fontSize.xl,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    lineHeight: typography.fontSize.xl * 1.4,
  },
  
  // Options Section
  optionsSection: {
    marginBottom: spacing.xl,
  },
  optionsLabel: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.medium,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  optionsContainer: {
    gap: spacing.sm,
  },
  
  // Footer Navigation
  footer: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  navigationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.lg,
  },
  backButtonText: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.semibold,
    color: colors.primary,
  },
  nextButton: {
    flex: 1,
  },
  skipButton: {
    width: 40,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default TestScreen;
