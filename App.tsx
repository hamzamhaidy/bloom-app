import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { View, ActivityIndicator } from 'react-native';

// Screens
import OnboardingScreen from './src/screens/OnboardingScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import HomeScreen from './src/screens/HomeScreen';
import TestScreen from './src/screens/TestScreen';
import ResultScreen from './src/screens/ResultScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import AboutScreen from './src/screens/AboutScreen';

// Types
import { RootStackParamList } from './src/utils/types';
import { colors } from './src/theme/colors';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [fontsLoaded] = useFonts({
    'StackSansHeadline-Regular': require('./assets/Stack_Sans_Headline/static/StackSansHeadline-Regular.ttf'),
    'StackSansHeadline-Medium': require('./assets/Stack_Sans_Headline/static/StackSansHeadline-Medium.ttf'),
    'StackSansHeadline-SemiBold': require('./assets/Stack_Sans_Headline/static/StackSansHeadline-SemiBold.ttf'),
    'StackSansHeadline-Bold': require('./assets/Stack_Sans_Headline/static/StackSansHeadline-Bold.ttf'),
    'StackSansHeadline-Light': require('./assets/Stack_Sans_Headline/static/StackSansHeadline-Light.ttf'),
    'StackSansHeadline-ExtraLight': require('./assets/Stack_Sans_Headline/static/StackSansHeadline-ExtraLight.ttf'),
  });

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <Stack.Navigator
          initialRouteName="Onboarding"
          screenOptions={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        >
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen name="Test" component={TestScreen} />
          <Stack.Screen name="Result" component={ResultScreen} />
          <Stack.Screen name="History" component={HistoryScreen} />
          <Stack.Screen name="About" component={AboutScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
