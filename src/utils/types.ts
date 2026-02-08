export interface Question {
  id: string;
  text: string;
  direction: 'E' | 'I'; // E for Extrovert, I for Introvert
  category?: string;
}

export interface Answer {
  questionId: string;
  value: number; // 1-5 (Likert scale)
}

export interface TestResult {
  id: string;
  date: string; // ISO string
  extroPercent: number; // 0-100
  label: 
    | 'Strong Introvert' 
    | 'Moderate Introvert' 
    | 'Introvert-Leaning Ambivert' 
    | 'True Ambivert' 
    | 'Extrovert-Leaning Ambivert' 
    | 'Moderate Extrovert' 
    | 'Strong Extrovert';
  total: number;
  maxTotal: number;
  introScore?: number;
  extroScore?: number;
}

export type RootStackParamList = {
  Onboarding: undefined;
  Welcome: undefined;
  Home: undefined;
  Test: undefined;
  Result: { result: TestResult; fromHome?: boolean };
  History: undefined;
  About: undefined;
};
