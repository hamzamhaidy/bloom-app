import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Animated, Dimensions, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { typography } from '../theme/typography';

interface ChallengeCompleteModalProps {
  visible: boolean;
  onClose: () => void;
  streak: number;
}

const { width, height } = Dimensions.get('window');

const ChallengeCompleteModal: React.FC<ChallengeCompleteModalProps> = ({
  visible,
  onClose,
  streak,
}) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const modalOpacity = useRef(new Animated.Value(0)).current; // New: separate modal opacity
  const iconScaleAnim = useRef(new Animated.Value(0)).current;
  const iconRotateAnim = useRef(new Animated.Value(0)).current;
  const contentSlideAnim = useRef(new Animated.Value(30)).current;
  const contentOpacityAnim = useRef(new Animated.Value(0)).current;
  const confettiAnims = useRef([...Array(8)].map(() => new Animated.Value(0))).current;
  const confettiRotations = useRef([...Array(8)].map(() => new Animated.Value(0))).current;

  useEffect(() => {
    if (visible) {
      // Reset all animations
      scaleAnim.setValue(0);
      fadeAnim.setValue(0);
      modalOpacity.setValue(0);
      iconScaleAnim.setValue(0);
      iconRotateAnim.setValue(0);
      contentSlideAnim.setValue(30);
      contentOpacityAnim.setValue(0);
      confettiAnims.forEach((anim) => anim.setValue(0));
      confettiRotations.forEach((anim) => anim.setValue(0));

      // Sequence: Backdrop → Modal → Icon → Content → Confetti
      Animated.sequence([
        // Step 1: Backdrop fade in - Ultra smooth
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 250,
          easing: Easing.bezier(0.4, 0.0, 0.2, 1), // Material Design ease-out
          useNativeDriver: true,
        }),
        
        // Step 2: Modal scale in with gentle bounce AND fade
        Animated.parallel([
          Animated.spring(scaleAnim, {
            toValue: 1,
            tension: 100,
            friction: 16,
            useNativeDriver: true,
          }),
          Animated.timing(modalOpacity, {
            toValue: 1,
            duration: 300,
            easing: Easing.bezier(0.0, 0.0, 0.2, 1), // Smooth acceleration
            useNativeDriver: true,
          }),
        ]),
      ]).start(() => {
        // Step 3: Icon pop with rotation - Smooth overshoot
        Animated.parallel([
          Animated.spring(iconScaleAnim, {
            toValue: 1,
            tension: 140,
            friction: 13,
            useNativeDriver: true,
          }),
          Animated.timing(iconRotateAnim, {
            toValue: 1,
            duration: 550,
            easing: Easing.bezier(0.34, 1.56, 0.64, 1), // Custom bounce ease
            useNativeDriver: true,
          }),
        ]).start();

        // Step 4: Content slide up - Buttery smooth
        Animated.parallel([
          Animated.timing(contentSlideAnim, {
            toValue: 0,
            duration: 450,
            delay: 80,
            easing: Easing.bezier(0.25, 0.1, 0.25, 1), // Custom ease-out
            useNativeDriver: true,
          }),
          Animated.timing(contentOpacityAnim, {
            toValue: 1,
            duration: 450,
            delay: 80,
            easing: Easing.bezier(0.0, 0.0, 0.2, 1), // Smooth fade
            useNativeDriver: true,
          }),
        ]).start();

        // Step 5: Confetti burst (after icon starts) - Ultra smooth
        setTimeout(() => {
          Animated.stagger(
            30, // Reduced stagger for smoother wave
            confettiAnims.map((anim, index) =>
              Animated.parallel([
                // Position animation with custom bezier curve
                Animated.timing(anim, {
                  toValue: 1,
                  duration: 1000,
                  easing: Easing.bezier(0.25, 0.1, 0.25, 1), // Custom ease-out
                  useNativeDriver: true,
                }),
                // Rotation with smooth deceleration
                Animated.timing(confettiRotations[index], {
                  toValue: 1,
                  duration: 1200,
                  easing: Easing.out(Easing.poly(3)), // Smooth polynomial ease
                  useNativeDriver: true,
                }),
              ])
            )
          ).start();
        }, 150);
      });
    } else {
      scaleAnim.setValue(0);
      fadeAnim.setValue(0);
      modalOpacity.setValue(0);
      iconScaleAnim.setValue(0);
      iconRotateAnim.setValue(0);
      contentSlideAnim.setValue(30);
      contentOpacityAnim.setValue(0);
      confettiAnims.forEach((anim) => anim.setValue(0));
      confettiRotations.forEach((anim) => anim.setValue(0));
    }
  }, [visible]);

  const handleClose = () => {
    // Ultra smooth exit: Scale down with elegant fade
    Animated.parallel([
      // Modal scales down smoothly
      Animated.timing(scaleAnim, {
        toValue: 0.92,
        duration: 250,
        easing: Easing.bezier(0.4, 0.0, 1, 1), // Material Design ease-in
        useNativeDriver: true,
      }),
      // Backdrop fades out
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 250,
        easing: Easing.bezier(0.4, 0.0, 0.6, 1), // Smooth deceleration
        useNativeDriver: true,
      }),
      // Modal content fades
      Animated.timing(modalOpacity, {
        toValue: 0,
        duration: 220,
        easing: Easing.bezier(0.4, 0.0, 1, 1), // Quick but smooth fade
        useNativeDriver: true,
      }),
      // Content fades slightly faster
      Animated.timing(contentOpacityAnim, {
        toValue: 0,
        duration: 180,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start(() => onClose());
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={handleClose}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={handleClose}>
        <Animated.View style={[styles.overlayBackground, { opacity: fadeAnim }]} />

        {/* Animated Confetti Elements - Ultra Smooth */}
        {confettiAnims.map((anim, index) => {
          const angle = (index * 45) * (Math.PI / 180);
          const distance = 110;
          const translateX = Math.cos(angle) * distance;
          const translateY = Math.sin(angle) * distance;

          return (
            <Animated.View
              key={index}
              style={[
                styles.confetti,
                {
                  // Smooth opacity fade with natural curve
                  opacity: anim.interpolate({
                    inputRange: [0, 0.2, 0.6, 1],
                    outputRange: [0, 1, 0.8, 0.2],
                  }),
                  transform: [
                    {
                      // Smooth X movement with ease-out
                      translateX: anim.interpolate({
                        inputRange: [0, 0.4, 0.8, 1],
                        outputRange: [0, translateX * 0.5, translateX * 0.85, translateX],
                      }),
                    },
                    {
                      // Smooth Y movement with ease-out
                      translateY: anim.interpolate({
                        inputRange: [0, 0.4, 0.8, 1],
                        outputRange: [0, translateY * 0.5, translateY * 0.85, translateY],
                      }),
                    },
                    {
                      // Smooth continuous rotation
                      rotate: confettiRotations[index].interpolate({
                        inputRange: [0, 0.5, 1],
                        outputRange: ['0deg', `${180 + index * 22}deg`, `${360 + index * 45}deg`],
                      }),
                    },
                    {
                      // Natural scale with subtle overshoot
                      scale: anim.interpolate({
                        inputRange: [0, 0.3, 0.7, 1],
                        outputRange: [0, 1.3, 1.1, 0.95],
                      }),
                    },
                  ],
                },
              ]}
            >
              <Ionicons
                name="sparkles"
                size={20}
                color={index % 2 === 0 ? colors.primary : colors.accent}
              />
            </Animated.View>
          );
        })}

        <Animated.View
          style={[
            styles.modalContainer,
            {
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <Animated.View style={{ opacity: modalOpacity }}>
            <TouchableOpacity activeOpacity={1}>
              <LinearGradient
                colors={['#f0f9ff', colors.surface, '#fef3ff']}
                locations={[0, 0.5, 1]}
                style={styles.gradientContainer}
              >
              {/* Success Icon - Animated */}
              <Animated.View 
                style={[
                  styles.iconContainer,
                  {
                    transform: [
                      { scale: iconScaleAnim },
                      {
                        rotate: iconRotateAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['-20deg', '0deg'],
                        }),
                      },
                    ],
                  },
                ]}
              >
                <LinearGradient
                  colors={[colors.success, colors.primary]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.iconCircle}
                >
                  <Ionicons name="checkmark" size={48} color={colors.textInverse} />
                </LinearGradient>
              </Animated.View>

              {/* Title & Content - Animated */}
              <Animated.View
                style={{
                  width: '100%',
                  opacity: contentOpacityAnim,
                  transform: [{ translateY: contentSlideAnim }],
                }}
              >
                <Text style={styles.title}>Amazing! 🎉</Text>
                <Text style={styles.subtitle}>Challenge completed successfully</Text>
              </Animated.View>

              {/* Streak Info - Animated */}
              <Animated.View
                style={{
                  width: '100%',
                  opacity: contentOpacityAnim,
                  transform: [{ translateY: contentSlideAnim }],
                }}
              >
                {streak > 0 && (
                  <View style={styles.streakContainer}>
                    <View style={styles.streakBadge}>
                      <Ionicons name="flame" size={20} color={colors.accent} />
                      <Text style={styles.streakNumber}>{streak}</Text>
                    </View>
                    <Text style={styles.streakText}>Day Streak!</Text>
                  </View>
                )}

                {/* Motivational Message */}
                <View style={styles.messageBox}>
                  <Ionicons name="trending-up" size={18} color={colors.primary} />
                  <Text style={styles.messageText}>
                    You're making great progress on your growth journey!
                  </Text>
                </View>

                {/* Action Button */}
                <TouchableOpacity style={styles.actionButton} onPress={handleClose} activeOpacity={0.8}>
                  <Text style={styles.actionButtonText}>Continue</Text>
                </TouchableOpacity>
              </Animated.View>
            </LinearGradient>
          </TouchableOpacity>
          </Animated.View>
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.shadow,
  },
  confetti: {
    position: 'absolute',
    top: height / 2,
    left: width / 2,
  },
  modalContainer: {
    width: width * 0.85,
    maxWidth: 380,
  },
  gradientContainer: {
    borderRadius: borderRadius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 12,
  },

  // Icon
  iconContainer: {
    marginBottom: spacing.lg,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.success,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },

  // Title
  title: {
    fontSize: typography.fontSize.xxl,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },

  // Streak
  streakContainer: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.accent + '15',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  streakNumber: {
    fontSize: typography.fontSize.xl,
    fontFamily: typography.fontFamily.bold,
    color: colors.accent,
  },
  streakText: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.semibold,
    color: colors.text,
  },

  // Message Box
  messageBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.primary + '08',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.xl,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  messageText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.medium,
    color: colors.primary,
    lineHeight: 20,
    marginLeft: spacing.sm,
  },

  // Action Button
  actionButton: {
    width: '100%',
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonText: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.bold,
    color: colors.textInverse,
  },
});

export default React.memo(ChallengeCompleteModal);
