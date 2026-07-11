import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { typography } from '../theme/typography';

interface SpectrumBarProps {
  percentage: number; // 0-100
}

const SpectrumBar: React.FC<SpectrumBarProps> = ({ percentage }) => {
  // Animated value for the pointer position
  const animatedPosition = useRef(new Animated.Value(0)).current;
  const animatedScale = useRef(new Animated.Value(1)).current;
  const [displayValue, setDisplayValue] = React.useState(0);

  useEffect(() => {
    // Reset to 0 when percentage changes
    animatedPosition.setValue(0);
    animatedScale.setValue(1);
    setDisplayValue(0);

    // Add a slight delay before animation for dramatic effect
    const timer = setTimeout(() => {
      // Animate the pointer from 0 to target percentage
      Animated.sequence([
        Animated.timing(animatedPosition, {
          toValue: percentage,
          duration: 1500, // 1.5 seconds for smooth animation
          easing: Easing.out(Easing.cubic), // Smooth easing
          useNativeDriver: false, // Cannot use native driver for positioning
        }),
        // Pop effect when reaching destination
        Animated.sequence([
          Animated.timing(animatedScale, {
            toValue: 1.3,
            duration: 200,
            easing: Easing.out(Easing.back(2)),
            useNativeDriver: true,
          }),
          Animated.timing(animatedScale, {
            toValue: 1,
            duration: 200,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    }, 300); // 300ms delay for dramatic reveal

    // Animate the number counting up
    const listener = animatedPosition.addListener(({ value }) => {
      setDisplayValue(Math.round(value));
    });

    return () => {
      clearTimeout(timer);
      animatedPosition.removeListener(listener);
    };
  }, [percentage]);

  // Convert animated value to string for positioning
  const pointerLeft = animatedPosition.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  // Calculate both percentages
  const introPercent = 100 - displayValue;

  return (
    <View style={styles.container}>
      <View style={styles.labelsContainer}>
        <Text style={[styles.labelText, styles.introLabel]}>Introvert</Text>
        <Text style={[styles.labelText, styles.extroLabel]}>Extrovert</Text>
      </View>
      
      <View style={styles.barContainer}>
        <View style={styles.bar}>
          <Animated.View style={[styles.pointer, { left: pointerLeft }]}>
            <Animated.View style={[styles.pointerDot, { transform: [{ scale: animatedScale }] }]} />
          </Animated.View>
        </View>
      </View>
      
      <View style={styles.percentageContainer}>
        <Text style={styles.percentageText}>
          {introPercent}% Introverted  •  {displayValue}% Extroverted
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingVertical: spacing.md,
  },
  labelsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  labelText: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.semibold,
  },
  introLabel: {
    color: colors.introvert,
  },
  extroLabel: {
    color: colors.extrovert,
  },
  barContainer: {
    position: 'relative',
    marginBottom: spacing.md,
  },
  bar: {
    height: 12,
    backgroundColor: colors.divider,
    borderRadius: borderRadius.full,
    overflow: 'visible',
    position: 'relative',
    // Gradient effect using multiple layers
  },
  pointer: {
    position: 'absolute',
    top: -8,
    transform: [{ translateX: -12 }],
    width: 24,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointerDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    borderWidth: 4,
    borderColor: colors.surface,
    shadowColor: colors.shadowDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  percentageContainer: {
    alignItems: 'center',
  },
  percentageText: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.semibold,
    color: colors.textSecondary,
  },
});

export default React.memo(SpectrumBar);
