import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Dimensions,
  ScrollView,
} from 'react-native';
import Svg, { Path, Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList, TestResult } from '../utils/types';
import PrimaryButton from '../components/PrimaryButton';
import { colors } from '../theme/colors';
import { spacing, borderRadius } from '../theme/spacing';
import { typography } from '../theme/typography';
import { getHistory, clearHistory } from '../utils/storage';

type Props = NativeStackScreenProps<RootStackParamList, 'History'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const HistoryScreen: React.FC<Props> = ({ navigation }) => {
  const [history, setHistory] = useState<TestResult[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const data = await getHistory();
      setHistory(data);
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = () => {
    Alert.alert(
      'Clear History?',
      'Are you sure you want to delete all your test history? This cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearHistory();
              setHistory([]);
            } catch (error) {
              Alert.alert('Error', 'Failed to clear history. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleResultPress = (result: TestResult) => {
    navigation.navigate('Result', { result });
  };

  const getResultColor = (label: TestResult['label']) => {
    switch (label) {
      case 'Strong Introvert':
      case 'Moderate Introvert':
        return colors.introvert;
      case 'Introvert-Leaning Ambivert':
      case 'True Ambivert':
      case 'Extrovert-Leaning Ambivert':
        return colors.ambivert;
      case 'Moderate Extrovert':
      case 'Strong Extrovert':
        return colors.extrovert;
      default:
        return colors.primary;
    }
  };

  const renderHistoryItem = ({ item }: { item: TestResult }) => {
    const date = new Date(item.date);
    const formattedDate = date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const formattedTime = date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });

    return (
      <TouchableOpacity
        style={styles.historyItem}
        onPress={() => handleResultPress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.historyItemHeader}>
          <View
            style={[
              styles.labelDot,
              { backgroundColor: getResultColor(item.label) },
            ]}
          />
          <View style={styles.historyItemInfo}>
            <Text style={styles.historyItemLabel}>{item.label}</Text>
            <Text style={styles.historyItemDate}>
              {formattedDate} at {formattedTime}
            </Text>
          </View>
        </View>
        <View style={styles.historyItemScore}>
          <Text style={styles.scorePercentage}>{item.extroPercent}%</Text>
          <Text style={styles.scoreLabel}>Extroverted</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderProgressChart = () => {
    if (history.length === 0) return null;

    // Get ALL tests in chronological order (oldest to newest)
    const chartData = [...history].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    const maxValue = 100;
    const chartHeight = 140;
    // Dynamic width: fit 10 points on screen, then scroll for more
    const cardPadding = spacing.lg * 4;
    const minChartWidth = SCREEN_WIDTH - cardPadding;
    const minSpacing = minChartWidth / 9; // Space for 10 points (9 gaps)
    const calculatedWidth = Math.max(minChartWidth, (chartData.length - 1) * minSpacing);
    const chartWidth = calculatedWidth;
    const pointSpacing = chartData.length > 1 ? chartWidth / (chartData.length - 1) : chartWidth / 2;

    // Calculate average
    const average = Math.round(
      chartData.reduce((sum, item) => sum + item.extroPercent, 0) / chartData.length
    );

    // Calculate trend
    const first = chartData[0]?.extroPercent || 0;
    const last = chartData[chartData.length - 1]?.extroPercent || 0;
    const trend = last - first;
    const trendText = trend > 0 ? `+${trend}%` : `${trend}%`;

    return (
      <View style={styles.chartCard}>
        {/* Header */}
        <View style={styles.chartHeaderNew}>
          <View>
            <Text style={styles.chartTitleNew}>Extroversion Score</Text>
            <Text style={styles.chartAverageNew}>{average}%</Text>
            <Text style={[styles.chartTrendNew, { color: trend >= 0 ? '#48BB78' : '#F56565' }]}>
              {trend >= 0 ? '↗' : '↘'} {trendText} from first test
            </Text>
          </View>
        </View>

        {/* Chart Area - Scrollable */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chartScrollContent}
        >
          <View style={[styles.chartAreaNew, { width: chartWidth }]}>
            <Svg width={chartWidth} height={chartHeight}>
            {/* Gradient Definitions */}
            <Defs>
              {/* Green gradient for increases */}
              <LinearGradient id="greenGradient" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#48BB78" stopOpacity="0.3" />
                <Stop offset="100%" stopColor="#48BB78" stopOpacity="0.05" />
              </LinearGradient>
              {/* Red gradient for decreases */}
              <LinearGradient id="redGradient" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor="#F56565" stopOpacity="0.3" />
                <Stop offset="100%" stopColor="#F56565" stopOpacity="0.05" />
              </LinearGradient>
              {/* Teal gradient for neutral/first */}
              <LinearGradient id="tealGradient" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor={colors.primary} stopOpacity="0.3" />
                <Stop offset="100%" stopColor={colors.primary} stopOpacity="0.05" />
              </LinearGradient>
            </Defs>

            {/* Area fill path */}
            <Path
              d={(() => {
                if (chartData.length === 0) return '';
                
                // Start from first data point
                const firstX = 0;
                const firstY = ((100 - chartData[0].extroPercent) / maxValue) * chartHeight;
                let path = `M ${firstX} ${firstY}`;
                
                // Draw smooth curve through all points
                chartData.forEach((item, index) => {
                  const x = index * pointSpacing;
                  const y = ((100 - item.extroPercent) / maxValue) * chartHeight;
                  
                  if (index === 0) {
                    // Already at first point
                  } else {
                    const prevX = (index - 1) * pointSpacing;
                    const prevY = ((100 - chartData[index - 1].extroPercent) / maxValue) * chartHeight;
                    
                    // Super smooth bezier curve with horizontal control points
                    const dx = x - prevX;
                    const tension = 0.4; // Adjust smoothness
                    const cp1x = prevX + dx * tension;
                    const cp1y = prevY;
                    const cp2x = x - dx * tension;
                    const cp2y = y;
                    
                    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x} ${y}`;
                  }
                });
                
                // Close the path by going straight down, along bottom, then back to start
                const lastX = (chartData.length - 1) * pointSpacing;
                const lastY = ((100 - chartData[chartData.length - 1].extroPercent) / maxValue) * chartHeight;
                path += ` L ${lastX} ${chartHeight}`;
                path += ` L ${firstX} ${chartHeight}`;
                path += ` L ${firstX} ${firstY}`;
                path += ` Z`;
                
                return path;
              })()}
              fill={trend >= 0 ? 'url(#greenGradient)' : 'url(#redGradient)'}
            />

            {/* Single continuous line with color based on overall trend */}
            <Path
              d={(() => {
                if (chartData.length === 0) return '';
                
                let path = '';
                chartData.forEach((item, index) => {
                  const x = index * pointSpacing;
                  const y = ((100 - item.extroPercent) / maxValue) * chartHeight;
                  
                  if (index === 0) {
                    path += `M ${x} ${y}`;
                  } else {
                    const prevX = (index - 1) * pointSpacing;
                    const prevY = ((100 - chartData[index - 1].extroPercent) / maxValue) * chartHeight;
                    
                    // Super smooth bezier curve
                    const dx = x - prevX;
                    const tension = 0.4;
                    const cp1x = prevX + dx * tension;
                    const cp1y = prevY;
                    const cp2x = x - dx * tension;
                    const cp2y = y;
                    
                    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${x} ${y}`;
                  }
                });
                return path;
              })()}
              stroke={trend >= 0 ? '#48BB78' : '#F56565'}
              strokeWidth={3}
              fill="none"
              strokeLinecap="round"
            />
            
            {/* Data points - color based on overall trend */}
            {chartData.map((item, index) => {
              const x = index * pointSpacing;
              const y = ((100 - item.extroPercent) / maxValue) * chartHeight;
              
              // Use same color as line and gradient
              const pointColor = trend >= 0 ? '#48BB78' : '#F56565';
              
              return (
                <Circle
                  key={item.id}
                  cx={x}
                  cy={y}
                  r={5}
                  fill={pointColor}
                  stroke={colors.surface}
                  strokeWidth={2.5}
                />
              );
            })}
          </Svg>
          </View>
        </ScrollView>

        {/* X-axis labels - Also scrollable */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chartScrollContent}
        >
          <View style={[styles.xAxisLabels, { width: chartWidth }]}>
          {chartData.map((item, index) => {
            const date = new Date(item.date);
            const label = date.toLocaleDateString('en-US', { month: 'short' });
            const x = index * pointSpacing;
            
            return (
              <Text
                key={item.id}
                style={[
                  styles.xAxisLabel,
                  {
                    position: 'absolute',
                    left: index === 0 ? 0 : x - 15,
                  },
                ]}
              >
                {label}
              </Text>
            );
          })}
          </View>
        </ScrollView>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyEmoji}>📊</Text>
      <Text style={styles.emptyTitle}>No History Yet</Text>
      <Text style={styles.emptyText}>
        Take your first test to see your results appear here!
      </Text>
      <PrimaryButton
        title="Start Test"
        onPress={() => navigation.navigate('Test')}
        style={styles.emptyButton}
      />
    </View>
  );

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
          <Text style={styles.title}>Test History</Text>
          {history.length > 0 && (
            <TouchableOpacity onPress={handleClearHistory}>
              <Text style={styles.clearButton}>Clear</Text>
            </TouchableOpacity>
          )}
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        ) : history.length === 0 ? (
          renderEmptyState()
        ) : (
          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
          >
            {/* Progress Chart Section */}
            {renderProgressChart()}

            {/* History List Section */}
            <View style={styles.historySection}>
              <Text style={styles.sectionTitle}>Test History</Text>
              {history.map((item) => (
                <View key={item.id}>
                  {renderHistoryItem({ item })}
                </View>
              ))}
            </View>
          </ScrollView>
        )}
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
  scrollView: {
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
  clearButton: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.medium,
    color: colors.error,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
  },
  listContainer: {
    padding: spacing.lg,
  },
  
  // Chart Card
  chartCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    margin: spacing.lg,
    marginBottom: spacing.md,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  chartHeaderNew: {
    marginBottom: spacing.lg,
  },
  chartTitleNew: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.medium,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  chartAverageNew: {
    fontSize: 36,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  chartTrendNew: {
    fontSize: typography.fontSize.sm,
    fontFamily: typography.fontFamily.regular,
    color: colors.primary,
    textAlign: 'center',
  },
  chartScrollContent: {
    paddingHorizontal: 0,
  },
  chartAreaNew: {
    paddingVertical: spacing.md,
  },
  xAxisLabels: {
    flexDirection: 'row',
    height: 30,
    marginTop: spacing.sm,
    position: 'relative',
  },
  xAxisLabel: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
    color: colors.textTertiary,
    width: 40,
    textAlign: 'center',
  },
  chartWrapper: {
    flexDirection: 'row',
    marginTop: spacing.lg,
    marginBottom: spacing.md,
  },
  yAxisContainer: {
    height: 180,
    justifyContent: 'space-between',
  },
  yAxisItem: {
    height: 36,
    justifyContent: 'center',
    alignItems: 'flex-end',
  },
  yAxisLabel: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.medium,
    color: colors.textTertiary,
  },
  chartContainer: {
    flex: 1,
    height: 180,
    overflow: 'hidden',
  },
  chartInner: {
    height: 180,
    justifyContent: 'space-between',
    position: 'relative',
  },
  gridLineWrapper: {
    height: 36,
    justifyContent: 'center',
  },
  gridLine: {
    height: 1,
    backgroundColor: colors.divider,
    opacity: 0.25,
  },
  valueLabel: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.xs,
    paddingVertical: 3,
    borderRadius: borderRadius.sm,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    minWidth: 32,
    alignItems: 'center',
  },
  valueLabelText: {
    fontSize: 11,
    fontFamily: typography.fontFamily.bold,
    color: colors.primary,
  },
  
  // History Section
  historySection: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    marginBottom: spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  emptyListContainer: {
    flexGrow: 1,
  },
  historyItem: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  historyItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  labelDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: spacing.md,
  },
  historyItemInfo: {
    flex: 1,
  },
  historyItemLabel: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.semibold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  historyItemDate: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    color: colors.textTertiary,
  },
  historyItemScore: {
    alignItems: 'flex-end',
  },
  scorePercentage: {
    fontSize: typography.fontSize.xl,
    fontFamily: typography.fontFamily.bold,
    color: colors.primary,
  },
  scoreLabel: {
    fontSize: typography.fontSize.xs,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontSize: typography.fontSize.xl,
    fontFamily: typography.fontFamily.bold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  emptyText: {
    fontSize: typography.fontSize.md,
    fontFamily: typography.fontFamily.regular,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: typography.fontSize.md * typography.lineHeight.relaxed,
  },
  emptyButton: {
    minWidth: 200,
  },
});

export default HistoryScreen;
