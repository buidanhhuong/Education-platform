export type UserRole = 'teacher' | 'student';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar_url?: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number; // Index of the correct option
}

export interface Lesson {
  id: string;
  module_id: string;
  title: string;
  content: string; // Markdown or HTML
  order: number;
  quiz?: QuizQuestion[];
}

export interface Module {
  id: string;
  course_id: string;
  title: string;
  description: string;
  order: number;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  teacher_id: string;
  title: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimated_duration: string;
  created_at: string;
  modules: Module[];
  tags: string[];
}

export interface Enrollment {
  id: string;
  student_id: string;
  course_id: string;
  enrolled_at: string;
  progress_percentage: number;
  last_accessed_at: string;
}

export interface LessonProgress {
  id: string;
  student_id: string;
  lesson_id: string;
  completed: boolean;
  score?: number; // For quizzes
  completed_at?: string;
}

export interface Streak {
  student_id: string;
  current_streak: number;
  longest_streak: number;
  last_activity_date: string; // ISO date string YYYY-MM-DD
  freeze_available: boolean;
}

export interface Achievement {
  id: string;
  student_id: string;
  type: 'streak_7' | 'course_complete' | 'quiz_master';
  earned_at: string;
  title: string;
  icon: string;
}
