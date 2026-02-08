export const typography = {
  // Font family - Stack Sans Headline
  // IMPORTANT: When using custom fonts, ONLY use fontFamily, NOT fontWeight
  // The weight is already built into each font file name
  fontFamily: {
    regular: 'StackSansHeadline-Regular',
    medium: 'StackSansHeadline-Medium',
    semibold: 'StackSansHeadline-SemiBold',
    bold: 'StackSansHeadline-Bold',
    light: 'StackSansHeadline-Light',
    extraLight: 'StackSansHeadline-ExtraLight',
  },
  
  // Font sizes
  fontSize: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 24,
    xxl: 32,
    xxxl: 40,
  },
  
  // Font weights - DO NOT USE with custom fonts!
  // These are kept for reference only
  // Using fontWeight with custom fontFamily causes conflicts in React Native
  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  
  // Line heights
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};
