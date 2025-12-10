export enum Difficulty {
  Easy = 'Easy',
  Medium = 'Medium',
  Hard = 'Hard',
  Extreme = 'Extreme'
}

export interface ScheduleItem {
  id: string;
  day: string;
  subject: string;
  startTime: string; // HH:MM
  durationMinutes: number;
  difficulty: Difficulty;
}

export interface Deadline {
  id: string;
  title: string;
  dueDate: string; // YYYY-MM-DD
  priority: 'Low' | 'Medium' | 'High';
  estimatedHours: number;
}

export interface UserPreferences {
  stressLevel: number; // 1-10
  freeTimePerDay: number; // hours
  studyGoal: string;
}

export interface StudentData {
  schedule: ScheduleItem[];
  deadlines: Deadline[];
  preferences: UserPreferences;
  currentFeedback?: string; // New: For Feedback Loop (e.g., "I'm tired")
}

// AI Response Types
export interface PressurePoint {
  day: string;
  score: number; // 0-100
  reason: string;
}

export interface TimelineEvent {
  time: string;
  activity: string;
  type: 'class' | 'study' | 'break' | 'deadline';
  description: string;
  duration: number; // minutes
}

export interface DailyPlan {
  day: string;
  events: TimelineEvent[];
  focusScore: number;
}

export interface StudentPersona {
  type: string; // e.g., "Cú đêm", "Nước đến chân mới nhảy"
  description: string;
  strategy: string;
}

export interface OptimizationResult {
  pressureMap: PressurePoint[];
  timeline: DailyPlan[];
  suggestions: string[];
  overloadWarning?: string;
  studentPersona: StudentPersona; // New: Segmentation
  biasCheck: string; // New: Bias Detection statement
}