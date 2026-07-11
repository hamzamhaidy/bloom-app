import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { typography } from '../theme/typography';

interface PersonalitySwitchModalProps {
  visible: boolean;
  onClose: () => void;
  oldPersonality: string;
  newPersonality: string;
  oldColor: string;
  newColor: string;
}

const { height } = Dimensions.get('window');

const PersonalitySwitchModal: React.FC<PersonalitySwitchModalProps> = ({
  visible,
  onClose,
  oldPersonality,
  newPersonality,
  oldColor,
  newColor,
}) => {
  const slideAnim = useRef(new Animated.Value(height)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 65,
          friction: 11,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 100,
          friction: 10,
        }),
      ]).start();
    } else {
      slideAnim.setValue(height);
      fadeAnim.setValue(0);
      scaleAnim.setValue(0.8);
    }
  }, [visible]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: height,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => onClose());
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={handleClose}
    >
      <TouchableOpacity 
        style={styles.overlay}
        activeOpacity={1}
        onPress={handleClose}
      >
        <Animated.View 
          style={[
            styles.overlayBackground,
            { opacity: fadeAnim }
          ]} 
        />
        
        <Animated.View
          style={[
            styles.modalWrapper,
            {
              transform: [
                { translateY: slideAnim },
                { scale: scaleAnim }
              ],
            },
          ]}
        >
          <LinearGradient
            colors={[
              '#f0f4ff',  // Very light blue (almost white with blue tint)
              colors.surface,  // Pure white/surface
              '#faf8ff',  // Very light purple (almost white with purple tint)
            ]}
            locations={[0, 0.5, 1]}
            style={styles.modalContainer}
          >
            <TouchableOpacity activeOpacity={1}>
              {/* Drag Handle */}
              <View style={styles.dragHandle} />

            {/* Title */}
            <Text style={styles.title}>Profile Updated! 🎉</Text>
            <Text style={styles.subtitle}>
              Your personality profile has been successfully updated
            </Text>

            {/* Personality Transition - Vertical Layout */}
            <View style={styles.transitionContainer}>
              {/* Old Personality */}
              <View style={styles.personalityCard}>
                <View style={[styles.personalityBadge, { backgroundColor: oldColor + '15' }]}>
                  <Text style={[styles.personalityLabel, { color: oldColor }]}>
                    Previous
                  </Text>
                </View>
                <Text style={styles.personalityText} numberOfLines={2}>
                  {oldPersonality}
                </Text>
              </View>

              {/* Stylish Curved Arrow */}
              <View style={styles.arrowContainer}>
                <Svg width="60" height="60" viewBox="0 0 60 60">
                  {/* Curved path */}
                  <Path
                    d="M 30 5 Q 15 20, 30 35 Q 45 20, 30 5"
                    stroke={colors.primary}
                    strokeWidth="3"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Arrow line */}
                  <Path
                    d="M 30 8 L 30 48"
                    stroke={colors.primary}
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  {/* Arrow head - left side */}
                  <Path
                    d="M 30 48 L 22 40"
                    stroke={colors.primary}
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  {/* Arrow head - right side */}
                  <Path
                    d="M 30 48 L 38 40"
                    stroke={colors.primary}
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  {/* Decorative dots */}
                  <Path
                    d="M 15 15 L 15 15"
                    stroke={colors.accent}
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <Path
                    d="M 45 15 L 45 15"
                    stroke={colors.accent}
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </Svg>
              </View>

              {/* New Personality */}
              <View style={styles.personalityCard}>
                <View style={[styles.personalityBadge, { backgroundColor: newColor + '15' }]}>
                  <Text style={[styles.personalityLabel, { color: newColor }]}>
                    New
                  </Text>
                </View>
                <Text style={styles.personalityText} numberOfLines={2}>
                  {newPersonality}
                </Text>
              </View>
            </View>

            {/* Info Box */}
            <View style={styles.infoBox}>
              <Ionicons name="information-circle" size={20} color={colors.primary} />
              <Text style={styles.infoText}>
                Your daily challenges will now be tailored to your new personality profile
              </Text>
            </View>

            {/* Action Button */}
            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleClose}
              activeOpacity={0.8}
            >
              <Text style={styles.actionButtonText}>Continue to Home</Text>
              <Ionicons name="arrow-forward" size={20} color={colors.textInverse} />
            </TouchableOpacity>
          </TouchableOpacity>
          </LinearGradient>
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  overlayBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.shadow,
  },
  modalWrapper: {
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    overflow: 'hidden',
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  modalContainer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.xxxl,
  },
  
  // Drag Handle
  dragHandle: {
    width: 40,
    height: 4,
    backgroundColor: colors.divider,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: spacing.xl,
  },

  // Title
  title: {
    fontSize: typography.fontSize.xxl,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },

  // Transition - Vertical Layout
  transitionContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  personalityCard: {
    width: '100%',
    backgroundColor: colors.background,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  personalityBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.sm,
    marginBottom: spacing.xs,
  },
  personalityLabel: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.semibold,
    textTransform: 'uppercase',
  },
  personalityText: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
  },
  arrowContainer: {
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing.md,
  },

  // Info Box
  infoBox: {
    flexDirection: 'row',
    backgroundColor: colors.primary + '10',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.xl,
    gap: spacing.sm,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  infoText: {
    flex: 1,
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.medium,
    color: colors.primary,
  },

  // Action Button
  actionButton: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
  actionButtonText: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.bold,
    color: colors.textInverse,
  },
});

export default React.memo(PersonalitySwitchModal);
