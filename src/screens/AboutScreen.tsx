import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../utils/types';
import PrimaryButton from '../components/PrimaryButton';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { clearAllData } from '../utils/storage';

type Props = NativeStackScreenProps<RootStackParamList, 'About'>;

const AboutScreen: React.FC<Props> = ({ navigation }) => {
  const handleResetData = () => {
    Alert.alert(
      'Reset All Data?',
      'This will delete all your test results and history. This cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAllData();
              Alert.alert('Success', 'All data has been cleared.');
              navigation.navigate('Welcome');
            } catch (error) {
              Alert.alert('Error', 'Failed to reset data. Please try again.');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Text style={styles.backButtonText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>About</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About This Test</Text>
            <Text style={styles.sectionText}>
              This personality assessment helps you understand where you fall on the
              introvert-extrovert spectrum. It's based on common psychological traits
              associated with these personality types.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>How Scoring Works</Text>
            <Text style={styles.sectionText}>
              The test uses a 5-point Likert scale (from Strongly Disagree to Strongly
              Agree) across 30 questions. Each question is marked as either introvert-leaning
              or extrovert-leaning.
            </Text>
            <View style={styles.bulletPoint}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.bulletText}>
                For extrovert questions, higher agreement increases your extroversion score
              </Text>
            </View>
            <View style={styles.bulletPoint}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.bulletText}>
                For introvert questions, scoring is reversed
              </Text>
            </View>
            <View style={styles.bulletPoint}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.bulletText}>
                Your final score is calculated as a percentage (0-100%)
              </Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Result Labels</Text>
            <View style={styles.labelItem}>
              <View style={[styles.labelDot, { backgroundColor: colors.introvert }]} />
              <View style={styles.labelInfo}>
                <Text style={styles.labelTitle}>Mostly Introvert (0-40%)</Text>
                <Text style={styles.labelDescription}>
                  You recharge through alone time and prefer deeper connections
                </Text>
              </View>
            </View>
            <View style={styles.labelItem}>
              <View style={[styles.labelDot, { backgroundColor: colors.ambivert }]} />
              <View style={styles.labelInfo}>
                <Text style={styles.labelTitle}>Balanced / Ambivert (41-59%)</Text>
                <Text style={styles.labelDescription}>
                  You balance both introverted and extroverted traits
                </Text>
              </View>
            </View>
            <View style={styles.labelItem}>
              <View style={[styles.labelDot, { backgroundColor: colors.extrovert }]} />
              <View style={styles.labelInfo}>
                <Text style={styles.labelTitle}>Mostly Extrovert (60-100%)</Text>
                <Text style={styles.labelDescription}>
                  You gain energy from social interactions and group activities
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Privacy</Text>
            <Text style={styles.sectionText}>
              All your data is stored locally on your device. No information is sent to
              external servers. Your results remain completely private.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>App Version</Text>
            <Text style={styles.sectionText}>Version 1.0.0</Text>
          </View>

          <View style={styles.dangerZone}>
            <Text style={styles.dangerTitle}>Danger Zone</Text>
            <PrimaryButton
              title="Reset All Data"
              onPress={handleResetData}
              variant="outline"
              style={styles.dangerButton}
              textStyle={styles.dangerButtonText}
            />
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  backButton: {
    padding: spacing.xs,
  },
  backButtonText: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.medium,
    color: colors.primary,
  },
  title: {
    fontSize: typography.fontSize.xl,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 60,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: typography.fontSize.lg,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    marginBottom: spacing.md,
  },
  sectionText: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    lineHeight: typography.fontSize.md * typography.lineHeight.relaxed,
  },
  bulletPoint: {
    flexDirection: 'row',
    marginBottom: spacing.sm,
    paddingLeft: spacing.sm,
  },
  bullet: {
    fontSize: typography.fontSize.lg,
    color: colors.primary,
    marginRight: spacing.sm,
    lineHeight: typography.fontSize.md * typography.lineHeight.relaxed,
  },
  bulletText: {
    flex: 1,
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    lineHeight: typography.fontSize.md * typography.lineHeight.relaxed,
  },
  labelItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.md,
  },
  labelDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginTop: spacing.xs,
    marginRight: spacing.md,
  },
  labelInfo: {
    flex: 1,
  },
  labelTitle: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.semibold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  labelDescription: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    lineHeight: typography.fontSize.sm * typography.lineHeight.relaxed,
  },
  dangerZone: {
    marginTop: spacing.lg,
    paddingTop: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  dangerTitle: {
    fontSize: typography.fontSize.lg,
    fontFamily: typography.fontFamily.bold,
    color: colors.error,
    marginBottom: spacing.md,
  },
  dangerButton: {
    borderColor: colors.error,
  },
  dangerButtonText: {
    color: colors.error,
  },
});

export default AboutScreen;
