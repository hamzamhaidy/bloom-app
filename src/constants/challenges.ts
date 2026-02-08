export interface Challenge {
  id: string;
  text: string;
  difficulty: 'easy' | 'medium' | 'hard';
  icon: string; // Ionicon name
  category: string;
}

export const introvertChallenges: Challenge[] = [
  {
    id: 'intro_1',
    text: 'Order your coffee with a friendly greeting and smile',
    difficulty: 'easy',
    icon: 'cafe-outline',
    category: 'Social Warmth',
  },
  {
    id: 'intro_2',
    text: 'Ask one person about their weekend or day',
    difficulty: 'easy',
    icon: 'chatbubble-outline',
    category: 'Conversation Starter',
  },
  {
    id: 'intro_3',
    text: 'Take your lunch break in a communal space',
    difficulty: 'medium',
    icon: 'restaurant-outline',
    category: 'Social Exposure',
  },
  {
    id: 'intro_4',
    text: 'Reply to an email or message with a warm, friendly tone',
    difficulty: 'easy',
    icon: 'mail-outline',
    category: 'Connection',
  },
  {
    id: 'intro_5',
    text: 'Wave hello or smile at 3 different people today',
    difficulty: 'easy',
    icon: 'hand-left-outline',
    category: 'Social Warmth',
  },
  {
    id: 'intro_6',
    text: 'Share one thought or opinion in a group conversation',
    difficulty: 'medium',
    icon: 'mic-outline',
    category: 'Voice & Presence',
  },
  {
    id: 'intro_7',
    text: 'Make a phone call instead of sending a text',
    difficulty: 'medium',
    icon: 'call-outline',
    category: 'Direct Communication',
  },
  {
    id: 'intro_8',
    text: 'Introduce yourself to someone you haven\'t met before',
    difficulty: 'hard',
    icon: 'people-outline',
    category: 'New Connections',
  },
  {
    id: 'intro_9',
    text: 'Give someone a genuine compliment',
    difficulty: 'easy',
    icon: 'heart-outline',
    category: 'Positive Expression',
  },
  {
    id: 'intro_10',
    text: 'Take a 10-minute walk outside without headphones',
    difficulty: 'medium',
    icon: 'walk-outline',
    category: 'Mindful Presence',
  },
];

export const extrovertChallenges: Challenge[] = [
  {
    id: 'extro_1',
    text: 'Practice 10 minutes of quiet reflection or meditation',
    difficulty: 'easy',
    icon: 'leaf-outline',
    category: 'Mindfulness',
  },
  {
    id: 'extro_2',
    text: 'Listen to someone without interrupting for 5 minutes',
    difficulty: 'medium',
    icon: 'ear-outline',
    category: 'Active Listening',
  },
  {
    id: 'extro_3',
    text: 'Spend your lunch break alone with a book or journal',
    difficulty: 'medium',
    icon: 'book-outline',
    category: 'Solo Time',
  },
  {
    id: 'extro_4',
    text: 'Write in a journal for 5 minutes about your day',
    difficulty: 'easy',
    icon: 'create-outline',
    category: 'Self-Reflection',
  },
  {
    id: 'extro_5',
    text: 'Let someone else lead the conversation today',
    difficulty: 'medium',
    icon: 'person-outline',
    category: 'Shared Space',
  },
  {
    id: 'extro_6',
    text: 'Take a solo walk and observe your surroundings',
    difficulty: 'easy',
    icon: 'footsteps-outline',
    category: 'Mindful Presence',
  },
  {
    id: 'extro_7',
    text: 'Pause before speaking and count to 3',
    difficulty: 'medium',
    icon: 'time-outline',
    category: 'Thoughtful Response',
  },
  {
    id: 'extro_8',
    text: 'Decline one social invitation to recharge alone',
    difficulty: 'hard',
    icon: 'home-outline',
    category: 'Self-Care',
  },
  {
    id: 'extro_9',
    text: 'Practice deep breathing for 5 minutes in a quiet space',
    difficulty: 'easy',
    icon: 'fitness-outline',
    category: 'Calm & Center',
  },
  {
    id: 'extro_10',
    text: 'Observe body language without speaking for 10 minutes',
    difficulty: 'medium',
    icon: 'eye-outline',
    category: 'Non-Verbal Awareness',
  },
];

export const ambivertChallenges: Challenge[] = [
  {
    id: 'ambi_1',
    text: 'Choose one: Start a conversation OR enjoy 10 minutes of solitude',
    difficulty: 'easy',
    icon: 'options-outline',
    category: 'Balanced Choice',
  },
  {
    id: 'ambi_2',
    text: 'Notice when you need social time vs. alone time today',
    difficulty: 'easy',
    icon: 'bulb-outline',
    category: 'Self-Awareness',
  },
  {
    id: 'ambi_3',
    text: 'Practice active listening in one conversation',
    difficulty: 'easy',
    icon: 'ear-outline',
    category: 'Connection',
  },
  {
    id: 'ambi_4',
    text: 'Take a break: social if you\'ve been alone, solo if you\'ve been social',
    difficulty: 'medium',
    icon: 'sync-outline',
    category: 'Balance',
  },
  {
    id: 'ambi_5',
    text: 'Share one thought and listen to one person\'s response',
    difficulty: 'easy',
    icon: 'swap-horizontal-outline',
    category: 'Give & Take',
  },
  {
    id: 'ambi_6',
    text: 'Set a boundary: say yes to connection OR no to protect energy',
    difficulty: 'medium',
    icon: 'shield-outline',
    category: 'Boundaries',
  },
  {
    id: 'ambi_7',
    text: 'Reflect: What energized you most today - people or solitude?',
    difficulty: 'easy',
    icon: 'analytics-outline',
    category: 'Self-Discovery',
  },
  {
    id: 'ambi_8',
    text: 'Initiate one social moment and take one quiet moment',
    difficulty: 'medium',
    icon: 'git-compare-outline',
    category: 'Both Sides',
  },
  {
    id: 'ambi_9',
    text: 'Notice your energy levels throughout the day',
    difficulty: 'easy',
    icon: 'battery-charging-outline',
    category: 'Energy Awareness',
  },
  {
    id: 'ambi_10',
    text: 'Practice flexibility: adapt your energy to the situation',
    difficulty: 'medium',
    icon: 'ribbon-outline',
    category: 'Adaptability',
  },
];

// Helper function to get challenges based on percentage
// Aligned with the 7-tier personality system
export const getChallengesForPersonality = (extroPercent: number): Challenge[] => {
  // Strong Introvert (0-30%) and Moderate Introvert (31-42%)
  if (extroPercent <= 42) {
    return introvertChallenges;
  } 
  // Introvert-Leaning Ambivert (43-47%), True Ambivert (48-53%), Extrovert-Leaning Ambivert (54-58%)
  else if (extroPercent <= 58) {
    return ambivertChallenges;
  } 
  // Moderate Extrovert (59-70%) and Strong Extrovert (71-100%)
  else {
    return extrovertChallenges;
  }
};

// Helper to get a random challenge
export const getRandomChallenge = (challenges: Challenge[]): Challenge => {
  const randomIndex = Math.floor(Math.random() * challenges.length);
  return challenges[randomIndex];
};
