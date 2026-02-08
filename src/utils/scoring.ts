import { Question, Answer, TestResult } from './types';

/**
 * Calculate the score based on answers
 * Uses Likert scale (1-5) with direction-based scoring
 */
export const calculateScore = (
  questions: Question[],
  answers: Answer[]
): TestResult => {
  let extroTotal = 0;
  let introTotal = 0;
  const maxPerQuestion = 5;
  const maxTotal = questions.length * maxPerQuestion;

  questions.forEach((question) => {
    const answer = answers.find((a) => a.questionId === question.id);
    if (!answer) return;

    const rawScore = answer.value;
    
    if (question.direction === 'E') {
      // Higher score = more extroverted
      extroTotal += rawScore;
    } else {
      // Reverse scoring for introvert questions
      // 5→1, 4→2, 3→3, 2→4, 1→5
      const reversedScore = 6 - rawScore;
      extroTotal += reversedScore;
    }
  });

  introTotal = maxTotal - extroTotal;
  
  // Calculate percentage (0-100)
  const extroPercent = Math.round((extroTotal / maxTotal) * 100);
  
  // Determine label with improved, psychologically-accurate thresholds
  // Based on standard deviation approach for personality assessments
  let label: TestResult['label'];
  if (extroPercent <= 30) {
    label = 'Strong Introvert';
  } else if (extroPercent <= 42) {
    label = 'Moderate Introvert';
  } else if (extroPercent <= 47) {
    label = 'Introvert-Leaning Ambivert';
  } else if (extroPercent <= 53) {
    label = 'True Ambivert';
  } else if (extroPercent <= 58) {
    label = 'Extrovert-Leaning Ambivert';
  } else if (extroPercent <= 70) {
    label = 'Moderate Extrovert';
  } else {
    label = 'Strong Extrovert';
  }

  return {
    id: Date.now().toString(),
    date: new Date().toISOString(),
    extroPercent,
    label,
    total: extroTotal,
    maxTotal,
    introScore: introTotal,
    extroScore: extroTotal,
  };
};

/**
 * Get explanation and tips based on result
 */
export const getResultContent = (result: TestResult) => {
  const { label } = result;

  switch (label) {
    case 'Strong Introvert':
      return {
        title: 'Strong Introvert',
        description:
          "You strongly prefer solitude and deep introspection. Social interactions drain your energy quickly, and you need significant alone time to recharge. You thrive in quiet, calm environments and prefer meaningful one-on-one connections.",
        tips: [
          'Honor your need for solitude without guilt',
          'Create a peaceful, personal sanctuary at home',
          'Choose intimate gatherings over large parties',
          'Set clear boundaries around your alone time',
        ],
        color: '#2563EB',
      };

    case 'Moderate Introvert':
      return {
        title: 'Moderate Introvert',
        description:
          "You lean toward introversion but can handle social situations when needed. You prefer quiet time and small groups, but you're capable of engaging in larger social settings occasionally. Deep conversations energize you more than small talk.",
        tips: [
          'Balance social time with regular recharge periods',
          'Choose quality over quantity in friendships',
          'Prepare yourself mentally before social events',
          'Embrace your thoughtful, reflective nature',
        ],
        color: '#3B82F6',
      };

    case 'Introvert-Leaning Ambivert':
      return {
        title: 'Introvert-Leaning Ambivert',
        description:
          "You're mostly balanced but lean slightly toward introversion. You enjoy socializing but need quiet time afterward. You adapt well to different situations but prefer environments that aren't overly stimulating.",
        tips: [
          'Notice when you need social time vs. alone time',
          'Mix group activities with solo hobbies',
          'Take breaks during long social events',
          'Trust your intuition about energy levels',
        ],
        color: '#8B5CF6',
      };

    case 'True Ambivert':
      return {
        title: 'True Ambivert',
        description:
          "You're perfectly balanced between introversion and extroversion. You're highly adaptable and can thrive in both social and solitary settings. Your energy depends on the context and your current needs.",
        tips: [
          'Embrace your flexibility as a unique strength',
          'Listen to your body about what you need each day',
          'Vary your activities between social and solo',
          'Use your adaptability to connect with diverse people',
        ],
        color: '#9F7AEA',
      };

    case 'Extrovert-Leaning Ambivert':
      return {
        title: 'Extrovert-Leaning Ambivert',
        description:
          "You're balanced but lean slightly toward extroversion. You gain energy from people but also appreciate quiet moments. You're comfortable in social settings and can easily switch between group and solo activities.",
        tips: [
          'Schedule both social activities and downtime',
          'Use your people skills while respecting your limits',
          'Enjoy group settings without overcommitting',
          'Take occasional solo breaks to recharge',
        ],
        color: '#EC4899',
      };

    case 'Moderate Extrovert':
      return {
        title: 'Moderate Extrovert',
        description:
          "You lean toward extroversion and gain energy from social interactions. You enjoy being around people and thrive in collaborative environments, but you can also appreciate some alone time when needed.",
        tips: [
          'Seek out social activities and group projects',
          'Balance your social calendar with rest periods',
          'Use your enthusiasm to bring people together',
          'Practice active listening in conversations',
        ],
        color: '#F43F5E',
      };

    case 'Strong Extrovert':
      return {
        title: 'Strong Extrovert',
        description:
          "You're highly extroverted and thrive on social interaction. Being around people energizes you, and you feel most alive in dynamic, stimulating environments. You excel at networking and building connections quickly.",
        tips: [
          'Embrace your natural social energy',
          'Lead group activities and collaborative projects',
          'Remember to schedule occasional quiet time',
          'Use your charisma to inspire and motivate others',
        ],
        color: '#DC2626',
      };

    default:
      // Fallback (should never happen)
      return {
        title: 'True Ambivert',
        description: 'You exhibit balanced traits between introversion and extroversion.',
        tips: ['Listen to your energy levels', 'Adapt to different situations', 'Embrace your flexibility'],
        color: '#9F7AEA',
      };
  }
};
