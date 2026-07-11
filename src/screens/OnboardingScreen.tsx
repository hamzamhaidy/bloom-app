import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  FlatList,
  Animated,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../utils/types';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { hasViewedOnboarding, markOnboardingViewed, isOnboardingCompleted } from '../utils/profileStorage';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface OnboardingPage {
  id: string;
  title: string;
  subtitle: string;
  icon?: string;
  image?: any;
  features?: { icon: string; text: string }[];
  gradient: string[];
}

const onboardingPages: OnboardingPage[] = [
  {
    id: '1',
    title: 'Understand Your\nSocial Style',
    subtitle: 'Discover your unique personality and unlock a personalized path to balanced growth',
    image: require('../../assets/onb/QSA.webp'),
    gradient: ['#319795', '#2C7A7B'],
  },
  {
    id: '2',
    title: 'Quick Self-\nAssessment',
    subtitle: 'Answer 30 thoughtful questions to reveal where you fall on the personality spectrum',
    image: require('../../assets/onb/SA.webp'),
    gradient: ['#4299E1', '#3182CE'],
  },
  {
    id: '3',
    title: 'Your Personalized\nGrowth Journey',
    subtitle: 'Receive daily challenges tailored to your personality to help you grow and balance',
    image: require('../../assets/onb/grwth.webp'),
    gradient: ['#9F7AEA', '#805AD5'],
  },
  {
    id: '4',
    title: 'Ready to\nBegin?',
    subtitle: 'Take the assessment, discover your personality, and start your daily growth journey today',
    image: require('../../assets/onb/WLCM.webp'),
    gradient: ['#48BB78', '#38A169'],
  },
];

const AnimatedFlatList = Animated.FlatList;

const OnboardingScreen: React.FC<Props> = ({ navigation }) => {
  const [currentPage, setCurrentPage] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    checkOnboardingStatus();
  }, []);

  const checkOnboardingStatus = async () => {
    // Check if user has already viewed onboarding
    const viewed = await hasViewedOnboarding();
    const completed = await isOnboardingCompleted();
    
    if (viewed && completed) {
      // User has seen onboarding and completed assessment - go to Home
      navigation.replace('Home');
    } else if (viewed) {
      // User has seen onboarding but not completed assessment - go to Test
      navigation.replace('Test');
    }
    // Otherwise, show onboarding screens
  };

  const handleMomentumScrollEnd = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const page = Math.round(offsetX / SCREEN_WIDTH);
    setCurrentPage(page);
  }, []);

  const handleNext = () => {
    if (currentPage < onboardingPages.length - 1) {
      const nextPage = currentPage + 1;
      flatListRef.current?.scrollToIndex({ index: nextPage, animated: true });
      setCurrentPage(nextPage);
    } else {
      handleGetStarted();
    }
  };

  const handleSkip = async () => {
    // Mark onboarding as viewed even if skipped
    await markOnboardingViewed();
    navigation.replace('Test');
  };

  const handleGetStarted = async () => {
    // Mark onboarding as viewed
    await markOnboardingViewed();
    navigation.replace('Test');
  };

  const renderPage = ({ item }: { item: OnboardingPage }) => (
    <View style={styles.page}>
      <View style={styles.pageContent}>
        {/* Image/Icon Section */}
        {item.image ? (
          <View style={styles.imageContainer}>
            <Image
              source={item.image}
              style={styles.characterImage}
              resizeMode="contain"
            />
          </View>
        ) : (
          <LinearGradient
            colors={item.gradient as [string, string, ...string[]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.iconContainer}
          >
            <Ionicons 
              name={item.icon as any} 
              size={Math.min(70, SCREEN_WIDTH * 0.18)} 
              color={colors.textInverse} 
            />
          </LinearGradient>
        )}

        {/* Text Content */}
        <View style={styles.textContent}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.subtitle}>{item.subtitle}</Text>
        </View>

        {/* Features Grid (if applicable) */}
        {item.features && (
          <View style={styles.featuresContainer}>
            {item.features.map((feature, index) => (
              <LinearGradient
                key={index}
                colors={['#FFFFFF', '#F8FAFB']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.featureItem}
              >
                <View style={styles.featureIconWrapper}>
                  <LinearGradient
                    colors={[colors.primaryLight, colors.primary]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.featureIconContainer}
                  >
                    <Ionicons 
                      name={feature.icon as any} 
                      size={Math.min(20, SCREEN_WIDTH * 0.05)} 
                      color={colors.textInverse} 
                    />
                  </LinearGradient>
                </View>
                <Text style={styles.featureText}>{feature.text}</Text>
              </LinearGradient>
            ))}
          </View>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Skip Button */}
      {currentPage < onboardingPages.length - 1 && (
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip} activeOpacity={0.7}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      )}

      {/* Pages */}
      <AnimatedFlatList
        ref={flatListRef}
        data={onboardingPages}
        renderItem={renderPage}
        keyExtractor={(item: OnboardingPage) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        scrollEventThrottle={16}
        bounces={false}
      />

      {/* Bottom Section */}
      <View style={styles.bottomSection}>
        {/* Pagination Dots */}
        <View style={styles.pagination}>
          {onboardingPages.map((_, index) => {
            const inputRange = [
              (index - 1) * SCREEN_WIDTH,
              index * SCREEN_WIDTH,
              (index + 1) * SCREEN_WIDTH,
            ];
            const dotWidth = scrollX.interpolate({
              inputRange,
              outputRange: [10, 32, 10],
              extrapolate: 'clamp',
            });
            const dotOpacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.3, 1, 0.3],
              extrapolate: 'clamp',
            });
            const dotColor = scrollX.interpolate({
              inputRange,
              outputRange: [
                colors.textTertiary,
                '#319795',
                colors.textTertiary,
              ],
              extrapolate: 'clamp',
            });
            return (
              <Animated.View
                key={index}
                style={[
                  styles.animatedDot,
                  {
                    width: dotWidth,
                    opacity: dotOpacity,
                    backgroundColor: dotColor,
                  },
                ]}
              />
            );
          })}
        </View>

        {/* CTA Button */}
        <TouchableOpacity
          onPress={handleNext}
          activeOpacity={0.85}
          style={styles.ctaButton}
        >
          <LinearGradient
            colors={['#319795', '#2C7A7B', '#234E52']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.ctaGradient}
          >
            <Text style={styles.ctaText}>
              {currentPage === onboardingPages.length - 1 ? "Let's Go!" : 'Next'}
            </Text>
            <Ionicons name="arrow-forward" size={20} color={colors.textInverse} />
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  skipButton: {
    position: 'absolute',
    top: spacing.lg,
    right: spacing.lg,
    zIndex: 10,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  skipText: {
    fontSize: Math.min(typography.fontSize.md, SCREEN_WIDTH * 0.038),
    fontFamily: typography.fontFamily.medium,
    color: colors.textSecondary,
  },
  
  // Page
  page: {
    width: SCREEN_WIDTH,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  pageContent: {
    alignItems: 'center',
    justifyContent: 'center',
    maxWidth: 400,
    width: '100%',
  },
  
  // Icon
  iconContainer: {
    width: Math.min(140, SCREEN_WIDTH * 0.35),
    height: Math.min(140, SCREEN_WIDTH * 0.35),
    borderRadius: Math.min(70, SCREEN_WIDTH * 0.175),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md + spacing.sm,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  
  // Image
  imageContainer: {
    width: Math.min(220, SCREEN_WIDTH * 0.55),
    height: Math.min(220, SCREEN_WIDTH * 0.55),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Math.min(spacing.xs, SCREEN_WIDTH * 0.015),
  },
  characterImage: {
    width: '100%',
    height: '100%',
  },
  
  // Text
  textContent: {
    alignItems: 'center',
    marginBottom: Math.min(spacing.md, SCREEN_WIDTH * 0.035),
    width: '100%',
  },
  title: {
    fontSize: Math.min(typography.fontSize.xxxl, SCREEN_WIDTH * 0.08),
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    textAlign: 'center',
    marginBottom: Math.min(spacing.sm, SCREEN_WIDTH * 0.025),
    lineHeight: Math.min(typography.fontSize.xxxl, SCREEN_WIDTH * 0.08) * 1.3,
    paddingHorizontal: spacing.sm,
  },
  subtitle: {
    fontSize: Math.min(typography.fontSize.md, SCREEN_WIDTH * 0.04),
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: Math.min(typography.fontSize.md, SCREEN_WIDTH * 0.04) * 1.5,
    paddingHorizontal: spacing.md,
  },
  
  // Features
  featuresContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm + 2,
    marginTop: spacing.sm,
    width: '100%',
  },
  featureItem: {
    width: Math.min(155, (SCREEN_WIDTH - spacing.lg * 2 - spacing.sm - 4) / 2),
    borderRadius: borderRadius.xl,
    padding: spacing.md,
    paddingVertical: spacing.md + spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.06)',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  featureIconWrapper: {
    marginBottom: spacing.sm,
  },
  featureIconContainer: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  featureText: {
    fontSize: Math.min(typography.fontSize.sm, SCREEN_WIDTH * 0.0345),
    fontFamily: typography.fontFamily.semibold,
    color: colors.text,
    textAlign: 'center',
    lineHeight: Math.min(typography.fontSize.sm, SCREEN_WIDTH * 0.0345) * 1.4,
  },
  
  // Bottom Section
  bottomSection: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    paddingTop: spacing.sm,
  },
  
  // Pagination
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.lg,
    gap: spacing.xs + 2,
  },
  animatedDot: {
    height: 10,
    borderRadius: 5,
  },
  
  // CTA Button
  ctaButton: {
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  ctaGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  ctaText: {
    fontSize: Math.min(typography.fontSize.lg, SCREEN_WIDTH * 0.045),
    fontFamily: typography.fontFamily.bold,
    color: colors.textInverse,
  },
});

export default OnboardingScreen;
