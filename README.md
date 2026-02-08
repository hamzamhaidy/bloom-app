# Introvert vs Extrovert Test 🧠✨

A beautifully designed React Native mobile app built with Expo that helps users discover where they fall on the introvert-extrovert spectrum through a simple personality test.

## 🎯 Features

- **Quick Test**: 30 carefully crafted questions covering various aspects of personality
- **Visual Results**: Beautiful spectrum visualization showing your personality type
- **Offline-First**: Works completely offline with local data storage
- **History Tracking**: Keep track of all your previous test results
- **Privacy-Focused**: All data stored locally on your device - no backend, no servers
- **Modern UI**: Clean, polished interface with smooth animations and interactions

## 📱 Screenshots

The app includes:
- Welcome screen with quick start option
- Interactive test flow with progress tracking
- Comprehensive results with personalized tips
- History view of all past tests
- About section explaining the scoring system

## 🏗️ Tech Stack

- **Framework**: Expo React Native
- **Language**: TypeScript
- **Navigation**: React Navigation (Native Stack)
- **Storage**: AsyncStorage
- **UI**: Custom components with modern design system

## 📦 Installation

### Prerequisites

- Node.js (v18 or later)
- npm or yarn
- Expo CLI
- iOS Simulator (for Mac) or Android Emulator

### Setup

1. **Navigate to the project directory**:
   ```bash
   cd introquiz
   ```

2. **Install dependencies** (already installed):
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm start
   ```

4. **Run on your device**:
   - **iOS**: Press `i` or run `npm run ios`
   - **Android**: Press `a` or run `npm run android`
   - **Web**: Press `w` or run `npm run web`
   - **Physical Device**: Scan the QR code with Expo Go app

## 📁 Project Structure

```
introquiz/
├── App.tsx                 # Main app entry with navigation
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── PrimaryButton.tsx
│   │   ├── AnswerOptionCard.tsx
│   │   ├── ProgressBar.tsx
│   │   └── SpectrumBar.tsx
│   ├── screens/            # App screens
│   │   ├── WelcomeScreen.tsx
│   │   ├── TestScreen.tsx
│   │   ├── ResultScreen.tsx
│   │   ├── HistoryScreen.tsx
│   │   └── AboutScreen.tsx
│   ├── constants/          # Static data
│   │   └── questions.ts    # 30 personality test questions
│   ├── utils/              # Utilities and helpers
│   │   ├── types.ts        # TypeScript types
│   │   ├── scoring.ts      # Score calculation logic
│   │   └── storage.ts      # AsyncStorage helpers
│   └── theme/              # Design system
│       ├── colors.ts
│       ├── spacing.ts
│       └── typography.ts
└── package.json
```

## 🧮 How Scoring Works

The test uses a **5-point Likert scale** for each question:
- **1** = Strongly Disagree
- **2** = Disagree
- **3** = Neutral
- **4** = Agree
- **5** = Strongly Agree

### Scoring Algorithm

1. Each question is tagged with a direction:
   - **'E'** = Extrovert-leaning question
   - **'I'** = Introvert-leaning question

2. For **Extrovert questions**: Higher agreement = higher extroversion score
3. For **Introvert questions**: Scoring is **reversed** (5→1, 4→2, 3→3, 2→4, 1→5)

4. Final score is calculated as a percentage (0-100%)

### Result Labels

- **0-40%**: Mostly Introvert
- **41-59%**: Balanced / Ambivert
- **60-100%**: Mostly Extrovert

## 🎨 Design System

The app uses a consistent design system:

### Colors
- Primary: `#6C63FF` (Purple)
- Accent: `#FF6B9D` (Pink)
- Background: `#F8F9FA` (Light Gray)
- Surface: `#FFFFFF` (White)

### Typography
- Font sizes: 12px - 40px
- Font weights: Regular (400) - Bold (700)
- Line heights: Tight (1.2), Normal (1.5), Relaxed (1.75)

### Spacing
- XS: 4px
- SM: 8px
- MD: 16px
- LG: 24px
- XL: 32px
- XXL: 48px
- XXXL: 64px

## 💾 Data Storage

### AsyncStorage Keys
- `@ivse:lastResult` - Stores the most recent test result
- `@ivse:history` - Array of all test results (max 50 items)

### Data Structure
```typescript
{
  id: string;           // Unique identifier
  date: string;         // ISO timestamp
  extroPercent: number; // 0-100
  label: string;        // "Mostly Introvert" | "Balanced / Ambivert" | "Mostly Extrovert"
  total: number;        // Raw score
  maxTotal: number;     // Maximum possible score
  introScore: number;   // Calculated introvert score
  extroScore: number;   // Calculated extrovert score
}
```

## 🚀 Key Features Explained

### 1. Welcome Screen
- Shows last result if available
- Quick access to start new test or view history
- Link to about section

### 2. Test Flow
- One question per screen for focused experience
- Progress bar showing position in test
- Back button to review/change previous answers
- Answers saved as you go
- Exit confirmation to prevent accidental data loss

### 3. Results Screen
- Visual spectrum bar showing your position
- Color-coded label badge
- Personalized description and tips
- Score breakdown details
- Options to retake, view history, or go home

### 4. History Screen
- Chronological list of all past results
- Quick view of date, time, and score
- Tap to view full result details
- Clear all option with confirmation

### 5. About Screen
- Explanation of scoring methodology
- Privacy information
- App version
- Reset data option (danger zone)

## 🔧 Development

### Running Tests
```bash
# The app is ready to run without additional configuration
npm start
```

### Modifying Questions
Edit `/src/constants/questions.ts` to add or modify questions:
```typescript
{
  id: '16',
  text: 'Your question text here',
  direction: 'E', // or 'I'
  category: 'Social', // Optional category
}
```

### Customizing Theme
Modify files in `/src/theme/` to change colors, spacing, or typography.

## 📝 Edge Cases Handled

✅ Empty storage state (first-time users)
✅ Mid-test exit confirmation
✅ Back button restores previous answers
✅ Next button disabled until answer selected
✅ Corrupted storage data (graceful fallback)
✅ History limit (max 50 items)
✅ Clear data confirmations

## 🎯 MVP Scope

This is a minimal viable product (MVP) focused on:
- ✅ Core test functionality
- ✅ Local data persistence
- ✅ Clean, modern UI
- ✅ Offline-first architecture
- ✅ No authentication required
- ✅ No backend dependencies

## 🔮 Future Enhancements

Potential features for future versions:
- Share results as image
- Detailed analytics and charts
- More question categories
- Custom themes
- Export data functionality
- Comparison with previous results

## 📄 License

This project is private and for personal/educational use.

## 🤝 Contributing

This is an MVP project. For suggestions or improvements, feel free to fork and enhance!

---

**Made with ❤️ using Expo and React Native**
