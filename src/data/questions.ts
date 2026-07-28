// ============================================================
// QUIZ QUESTIONS - EDIT THIS FILE TO CHANGE QUESTIONS
// ============================================================
//
// HOW TO EDIT A QUESTION (for non-programmers):
//
// 1. Find the question below by its id, e.g. 'python1-30'
//    (category + score). Do NOT change the id itself.
// 2. Change the text between the quotes:
//      question:      the question the students see
//      correctAnswer: the official correct answer
//      acceptedAnswers: other spellings that also count as correct
//      explanation:   one easy sentence shown after the reveal
// 3. Optional fields:
//      code:     Python code shown in a dark code box (use \n for new lines)
//      imageUrl: link to a picture (https://...)
//      options:  4 choices, ONLY for 'multiple-choice' questions
// 4. type must be one of:
//      'short-answer'    - student types the answer
//      'multiple-choice' - student taps one of the options
//      'true-false'      - student taps True or False
// 5. gradingMode:
//      'automatic' - the app checks the answer (teacher can still fix it)
//      'manual'    - the teacher marks Correct / Wrong per student
// 6. answerTimeSeconds: how long students get to answer (default 30)
//
// After editing, save the file and redeploy (or restart `npm run dev`).
// The 5 questions in the '?' category (teachers) are PLACEHOLDERS -
// replace them with real questions before the ceremony!
// ============================================================

export type CategoryKey = 'python1' | 'python2' | 'ai' | 'fun' | 'teachers';
export type QuestionScore = 10 | 20 | 30 | 40 | 50;
export type QuestionType = 'short-answer' | 'multiple-choice' | 'true-false';
export type GradingMode = 'automatic' | 'manual';

export interface QuizQuestion {
  id: string;
  category: CategoryKey;
  categoryLabel: string;
  score: QuestionScore;
  type: QuestionType;
  question: string;
  code?: string;
  imageUrl?: string;
  options?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  explanation: string;
  gradingMode: GradingMode;
  answerTimeSeconds?: number;
}

export interface CategoryInfo {
  key: CategoryKey;
  label: string;
  icon: string;
  description: string;
  /** false = hide the description on the board (the '?' category). */
  showDescriptionOnBoard: boolean;
  /** Shown when a question from this category is opened. */
  revealText?: string;
}

/** Board row order (top to bottom). */
export const CATEGORIES: CategoryInfo[] = [
  {
    key: 'python1',
    label: 'Python 1',
    icon: '🐍',
    description: 'Variables and arithmetic operations',
    showDescriptionOnBoard: true,
  },
  {
    key: 'python2',
    label: 'Python 2',
    icon: '🔁',
    description: 'Conditional statements and loops',
    showDescriptionOnBoard: true,
  },
  {
    key: 'ai',
    label: 'AI',
    icon: '🤖',
    description: 'Suno, ChatGPT, Gemini and vibe coding',
    showDescriptionOnBoard: true,
  },
  {
    key: 'fun',
    label: 'Fun Quiz',
    icon: '🎈',
    description: 'Nonsense and funny questions',
    showDescriptionOnBoard: true,
  },
  {
    key: 'teachers',
    label: 'Mystery',
    icon: '❓',
    description: 'Questions about the teachers and class memories',
    showDescriptionOnBoard: false, // keep it a secret on the board!
    revealText: 'Surprise! This question is about your teachers and class memories!',
  },
];

/** Board column order (left to right). Higher score = harder question. */
export const SCORES: QuestionScore[] = [10, 20, 30, 40, 50];

export const QUESTIONS: QuizQuestion[] = [
  // ==========================================================
  // PYTHON 1 - Variables and arithmetic operations
  // ==========================================================
  {
    id: 'python1-10',
    category: 'python1',
    categoryLabel: 'Python 1',
    score: 10,
    type: 'short-answer',
    question: 'In Python, which command shows text on the screen?',
    correctAnswer: 'print',
    acceptedAnswers: ['print', 'print()'],
    explanation: 'print = show. print() shows text on the screen.',
    gradingMode: 'automatic',
    answerTimeSeconds: 20,
  },
  {
    id: 'python1-20',
    category: 'python1',
    categoryLabel: 'Python 1',
    score: 20,
    type: 'multiple-choice',
    question: 'What is the result of this code?',
    code: 'print(3 + 4 * 2)',
    options: ['14', '11', '24', '32'],
    correctAnswer: '11',
    explanation: 'Python does * first: 4 * 2 = 8, then 3 + 8 = 11.',
    gradingMode: 'automatic',
    answerTimeSeconds: 25,
  },
  {
    id: 'python1-30',
    category: 'python1',
    categoryLabel: 'Python 1',
    score: 30,
    type: 'short-answer',
    question: 'What number does this code show?',
    code: 'age = 12\nage = age + 2\nprint(age)',
    correctAnswer: '14',
    acceptedAnswers: ['14'],
    explanation: 'A variable is a box. age starts at 12, then we add 2, so it shows 14.',
    gradingMode: 'automatic',
    answerTimeSeconds: 30,
  },
  {
    id: 'python1-40',
    category: 'python1',
    categoryLabel: 'Python 1',
    score: 40,
    type: 'multiple-choice',
    question: 'Which one is a str (text) in Python?',
    options: ['123', '"hello"', 'True', '3.14'],
    correctAnswer: '"hello"',
    explanation: 'Text inside quotes " " is a str. 123 is an int, True is a bool.',
    gradingMode: 'automatic',
    answerTimeSeconds: 35,
  },
  {
    id: 'python1-50',
    category: 'python1',
    categoryLabel: 'Python 1',
    score: 50,
    type: 'short-answer',
    question: 'Careful! What does this code show?',
    code: 'a = "5"\nb = "3"\nprint(a + b)',
    correctAnswer: '53',
    acceptedAnswers: ['53', '"53"', "'53'"],
    explanation: '"5" and "3" are str (text), not numbers. + joins text, so it shows 53.',
    gradingMode: 'automatic',
    answerTimeSeconds: 40,
  },

  // ==========================================================
  // PYTHON 2 - Conditional statements and loops
  // ==========================================================
  {
    id: 'python2-10',
    category: 'python2',
    categoryLabel: 'Python 2',
    score: 10,
    type: 'true-false',
    question: 'In Python, "if" is used to make a choice.',
    correctAnswer: 'True',
    explanation: 'True! if = choose. The code runs only when the condition is true.',
    gradingMode: 'automatic',
    answerTimeSeconds: 20,
  },
  {
    id: 'python2-20',
    category: 'python2',
    categoryLabel: 'Python 2',
    score: 20,
    type: 'multiple-choice',
    question: 'What does this code show?',
    code: 'x = 10\nif x > 5:\n    print("big")\nelse:\n    print("small")',
    options: ['big', 'small', 'error', 'nothing'],
    correctAnswer: 'big',
    explanation: '10 > 5 is True, so Python runs the if part and shows "big".',
    gradingMode: 'automatic',
    answerTimeSeconds: 25,
  },
  {
    id: 'python2-30',
    category: 'python2',
    categoryLabel: 'Python 2',
    score: 30,
    type: 'short-answer',
    question: 'How many times does this code print "Hi"?',
    code: 'for i in range(3):\n    print("Hi")',
    correctAnswer: '3',
    acceptedAnswers: ['3', 'three', '3 times', 'three times'],
    explanation: 'range(3) means 0, 1, 2 - so the loop runs 3 times.',
    gradingMode: 'automatic',
    answerTimeSeconds: 30,
  },
  {
    id: 'python2-40',
    category: 'python2',
    categoryLabel: 'Python 2',
    score: 40,
    type: 'multiple-choice',
    question: 'What number does this code show?',
    code: 'count = 0\nfor i in range(5):\n    count = count + 2\nprint(count)',
    options: ['5', '2', '10', '7'],
    correctAnswer: '10',
    explanation: 'The loop runs 5 times and adds 2 each time: 5 x 2 = 10.',
    gradingMode: 'automatic',
    answerTimeSeconds: 35,
  },
  {
    id: 'python2-50',
    category: 'python2',
    categoryLabel: 'Python 2',
    score: 50,
    type: 'short-answer',
    question:
      'Hard one! HINT: % means "remainder". 4 % 2 = 0 (even), 5 % 2 = 1 (odd). What number does this code show?',
    code: 'total = 0\nfor i in range(1, 6):\n    if i % 2 == 0:\n        total = total + i\nprint(total)',
    correctAnswer: '6',
    acceptedAnswers: ['6', 'six'],
    explanation:
      'i % 2 == 0 means "i is an even number". i goes 1,2,3,4,5, so only 2 and 4 are added: 2 + 4 = 6.',
    gradingMode: 'automatic',
    answerTimeSeconds: 45,
  },

  // ==========================================================
  // AI - Suno, ChatGPT, Gemini and vibe coding
  // ==========================================================
  {
    id: 'ai-10',
    category: 'ai',
    categoryLabel: 'AI',
    score: 10,
    type: 'short-answer',
    question: 'Which AI tool did we use to make songs?',
    correctAnswer: 'Suno',
    acceptedAnswers: ['suno', 'suno ai'],
    explanation: 'Suno makes music from a text prompt. We made our own songs with it!',
    gradingMode: 'automatic',
    answerTimeSeconds: 20,
  },
  {
    id: 'ai-20',
    category: 'ai',
    categoryLabel: 'AI',
    score: 20,
    type: 'multiple-choice',
    question: 'Which AI tool did we use to make our pixel profile pictures?',
    options: ['ChatGPT', 'Suno', 'Gemini', 'HeyGen'],
    correctAnswer: 'Gemini',
    explanation: 'On day 1 we used Gemini to turn our faces into pixel art.',
    gradingMode: 'automatic',
    answerTimeSeconds: 25,
  },
  {
    id: 'ai-30',
    category: 'ai',
    categoryLabel: 'AI',
    score: 30,
    type: 'true-false',
    question: 'AI can sometimes give a wrong answer, so we should always check it ourselves.',
    correctAnswer: 'True',
    explanation:
      'True! AI is a helper, not a perfect teacher. Always check the answer with your own eyes.',
    gradingMode: 'automatic',
    answerTimeSeconds: 30,
  },
  {
    id: 'ai-40',
    category: 'ai',
    categoryLabel: 'AI',
    score: 40,
    type: 'multiple-choice',
    question: 'Which tool did we use for vibe coding - building a website with prompts?',
    options: ['Lovable', 'Google Earth', 'Suno', 'Padlet'],
    correctAnswer: 'Lovable',
    explanation: 'Lovable builds a real website from your prompt. That is vibe coding!',
    gradingMode: 'automatic',
    answerTimeSeconds: 35,
  },
  {
    id: 'ai-50',
    category: 'ai',
    categoryLabel: 'AI',
    score: 50,
    type: 'short-answer',
    question:
      'A good website prompt has 3 parts: WHO you are, WHAT to show, and the ___?',
    correctAnswer: 'style',
    acceptedAnswers: ['style', 'the style', 'your style', 'design'],
    explanation: 'Who + What + Style = a strong prompt. Style tells the AI how it should look.',
    gradingMode: 'automatic',
    answerTimeSeconds: 40,
  },

  // ==========================================================
  // FUN QUIZ - Nonsense and funny questions
  // ==========================================================
  {
    id: 'fun-10',
    category: 'fun',
    categoryLabel: 'Fun Quiz',
    score: 10,
    type: 'multiple-choice',
    question: 'It has many keys, but it cannot open any door. What is it?',
    options: ['A keyboard', 'A mouse', 'A monitor', 'A banana'],
    correctAnswer: 'A keyboard',
    explanation: 'A keyboard has many keys - but not for doors!',
    gradingMode: 'automatic',
    answerTimeSeconds: 20,
  },
  {
    id: 'fun-20',
    category: 'fun',
    categoryLabel: 'Fun Quiz',
    score: 20,
    type: 'short-answer',
    question: 'What gets wetter and wetter the more it dries?',
    correctAnswer: 'A towel',
    acceptedAnswers: ['towel', 'a towel', 'the towel'],
    explanation: 'A towel gets wet when it dries you!',
    gradingMode: 'automatic',
    answerTimeSeconds: 25,
  },
  {
    id: 'fun-30',
    category: 'fun',
    categoryLabel: 'Fun Quiz',
    score: 30,
    type: 'multiple-choice',
    question: 'Careful! How many months of the year have at least 28 days?',
    options: ['1 month', '2 months', '11 months', '12 months'],
    correctAnswer: '12 months',
    explanation:
      'Every month has 28 days or more! Even February has 28. Read the question carefully.',
    gradingMode: 'automatic',
    answerTimeSeconds: 30,
  },
  {
    id: 'fun-40',
    category: 'fun',
    categoryLabel: 'Fun Quiz',
    score: 40,
    type: 'short-answer',
    question:
      'I am an odd number. Take away one letter, and I become even. What number am I?',
    correctAnswer: 'Seven',
    acceptedAnswers: ['seven', '7'],
    explanation: 'Seven - "s" = even!',
    gradingMode: 'automatic',
    answerTimeSeconds: 35,
  },
  {
    id: 'fun-50',
    category: 'fun',
    categoryLabel: 'Fun Quiz',
    score: 50,
    type: 'multiple-choice',
    question: 'A programmer is scared of one small "insect" in the computer. What is it?',
    options: ['A bug', 'A bee', 'An ant', 'A spider'],
    correctAnswer: 'A bug',
    explanation: 'A mistake in code is called a bug. But remember: a bug is a hint, not a failure!',
    gradingMode: 'automatic',
    answerTimeSeconds: 40,
  },

  // ==========================================================
  // ? (TEACHERS) - Questions about the teachers and class memories
  // !!! PLACEHOLDERS - replace these with real questions !!!
  // Keep gradingMode 'manual' if answers can be written many ways.
  // ==========================================================
  {
    id: 'teachers-10',
    category: 'teachers',
    categoryLabel: 'Mystery',
    score: 10,
    type: 'short-answer',
    question: 'Which country are your teachers from?',
    correctAnswer: 'Korea',
    acceptedAnswers: ['korea', 'south korea', 'republic of korea', 'korean', 'Korea', 'South Korea'],
    explanation: 'All four teachers are from Korea!',
    gradingMode: 'automatic',
    answerTimeSeconds: 20,
  },
  {
    id: 'teachers-20',
    category: 'teachers',
    categoryLabel: 'Mystery',
    score: 20,
    type: 'true-false',
    question: 'All four teachers go to the same university.',
    correctAnswer: 'False',
    explanation: 'Replace this explanation with the real story!',
    gradingMode: 'automatic',
    answerTimeSeconds: 25,
  },
  {
    id: 'teachers-30',
    category: 'teachers',
    categoryLabel: 'Mystery',
    score: 30,
    type: 'multiple-choice',
    question: 'Who is the YOUNGEST teacher?',
    options: ['Yeonwoo Go', 'Gabin Choi', 'Soobin Choi', 'Jiu Baek'],
    correctAnswer: 'Soobin Choi',
    explanation: 'Soobin Choi is the youngest of the four teachers!',
    gradingMode: 'automatic',
    answerTimeSeconds: 30,
  },
  {
    id: 'teachers-40',
    category: 'teachers',
    categoryLabel: 'Mystery',
    score: 40,
    type: 'multiple-choice',
    question: 'Who is the TALLEST teacher?',
    options: ['Yeonwoo Go', 'Gabin Choi', 'Soobin Choi', 'Jiu Baek'],
    correctAnswer: 'Yeonwoo Go',
    explanation: 'Yeonwoo Go is the tallest teacher!',
    gradingMode: 'automatic',
    answerTimeSeconds: 35,
  },
  {
    id: 'teachers-50',
    category: 'teachers',
    categoryLabel: 'Mystery',
    score: 50,
    type: 'short-answer',
    question: 'What is your teachers\u2019 team name?',
    correctAnswer: 'Ctrl+Sisters',
    acceptedAnswers: [
      'ctrl+sisters',
      'ctrl sisters',
      'ctrlsisters',
      'ctrl-sisters',
      'control sisters',
    ],
    explanation: 'Our team name is Ctrl+Sisters \u2014 like Ctrl on your keyboard!',
    gradingMode: 'manual',
    answerTimeSeconds: 40,
  },
];

export function getQuestionById(id: string | null | undefined): QuizQuestion | undefined {
  if (!id) return undefined;
  return QUESTIONS.find((q) => q.id === id);
}

export function getCategoryInfo(key: CategoryKey): CategoryInfo {
  return CATEGORIES.find((c) => c.key === key) ?? CATEGORIES[0];
}
