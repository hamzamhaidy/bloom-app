import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Animated, Dimensions, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { typography } from '../theme/typography';

interface NoChangeModalProps {
  visible: boolean;
  onClose: () => void;
  personalityLabel: string;
}

const { width } = Dimensions.get('window');

const NoChangeModal: React.FC<NoChangeModalProps> = ({
  visible,
  onClose,
  personalityLabel,
}) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const modalOpacity = useRef(new Animated.Value(0)).current;
  const iconScaleAnim = useRef(new Animated.Value(0)).current;
  const contentSlideAnim = useRef(new Animated.Value(30)).current;
  const contentOpacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Reset all animations
      scaleAnim.setValue(0);
      fadeAnim.setValue(0);
      modalOpacity.setValue(0);
      iconScaleAnim.setValue(0);
      contentSlideAnim.setValue(30);
      contentOpacityAnim.setValue(0);

      // Professional entrance animation
      Animated.sequence([
        // Backdrop fade
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 250,
          easing: Easing.bezier(0.4, 0.0, 0.2, 1),
          useNativeDriver: true,
        }),
        
        // Modal appears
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
            easing: Easing.bezier(0.0, 0.0, 0.2, 1),
            useNativeDriver: true,
          }),
        ]),
      ]).start(() => {
        // Icon pops
        Animated.spring(iconScaleAnim, {
          toValue: 1,
          tension: 140,
          friction: 13,
          useNativeDriver: true,
        }).start();

        // Content slides up
        Animated.parallel([
          Animated.timing(contentSlideAnim, {
            toValue: 0,
            duration: 450,
            delay: 80,
            easing: Easing.bezier(0.25, 0.1, 0.25, 1),
            useNativeDriver: true,
          }),
          Animated.timing(contentOpacityAnim, {
            toValue: 1,
            duration: 450,
            delay: 80,
            easing: Easing.bezier(0.0, 0.0, 0.2, 1),
            useNativeDriver: true,
          }),
        ]).start();
      });
    } else {
      scaleAnim.setValue(0);
      fadeAnim.setValue(0);
      modalOpacity.setValue(0);
      iconScaleAnim.setValue(0);
      contentSlideAnim.setValue(30);
      contentOpacityAnim.setValue(0);
    }
  }, [visible]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(scaleAnim, {
        toValue: 0.92,
        duration: 250,
        easing: Easing.bezier(0.4, 0.0, 1, 1),
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 250,
        easing: Easing.bezier(0.4, 0.0, 0.6, 1),
        useNativeDriver: true,
      }),
      Animated.timing(modalOpacity, {
        toValue: 0,
        duration: 220,
        easing: Easing.bezier(0.4, 0.0, 1, 1),
        useNativeDriver: true,
      }),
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
                colors={['#fff4f0', colors.surface, '#fff8f4']}
                locations={[0, 0.5, 1]}
                style={styles.gradientContainer}
              >
                {/* Info Icon - Animated */}
                <Animated.View 
                  style={[
                    styles.iconContainer,
                    {
                      transform: [{ scale: iconScaleAnim }],
                    },
                  ]}
                >
                  <View style={styles.iconCircle}>
                    <Ionicons name="information-circle" size={56} color={colors.warning} />
                  </View>
                </Animated.View>

                {/* Title & Content - Animated */}
                <Animated.View
                  style={{
                    width: '100%',
                    opacity: contentOpacityAnim,
                    transform: [{ translateY: contentSlideAnim }],
                  }}
                >
                  <Text style={styles.title}>No Changes Detected</Text>
                  <Text style={styles.subtitle}>
                    Your personality is still
                  </Text>

                  {/* Personality Badge */}
                  <View style={styles.personalityBadge}>
                    <Ionicons name="person" size={18} color={colors.primary} />
                    <Text style={styles.personalityText}>{personalityLabel}</Text>
                  </View>

                  {/* Info Message */}
                  <View style={styles.messageBox}>
                    <Ionicons name="bulb-outline" size={18} color={colors.warning} />
                    <Text style={styles.messageText}>
                      Retake the assessment to see if your personality has evolved over time!
                    </Text>
                  </View>

                  {/* Action Button */}
                  <TouchableOpacity style={styles.actionButton} onPress={handleClose} activeOpacity={0.8}>
                    <Text style={styles.actionButtonText}>Got it</Text>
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
    backgroundColor: colors.warning + '15',
    alignItems: 'center',
    justifyContent: 'center',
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
    marginBottom: spacing.md,
    textAlign: 'center',
  },

  // Personality Badge
  personalityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary + '12',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    alignSelf: 'center',
    marginBottom: spacing.lg,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.primary + '30',
  },
  personalityText: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.bold,
    color: colors.primary,
  },

  // Message Box
  messageBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.warning + '08',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.xl,
    borderLeftWidth: 3,
    borderLeftColor: colors.warning,
  },
  messageText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.medium,
    color: colors.warning,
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

export default React.memo(NoChangeModal);
