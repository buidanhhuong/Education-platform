import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Course, Enrollment, LessonProgress, Streak, Module, Lesson, Achievement } from '../types';

interface DataContextType {
  courses: Course[];
  enrollments: Enrollment[];
  progress: LessonProgress[];
  streaks: Record<string, Streak>;
  achievements: Achievement[];
  addCourse: (course: Course) => void;
  enrollInCourse: (studentId: string, courseId: string) => void;
  completeLesson: (studentId: string, lessonId: string, courseId: string, score?: number) => void;
  getStudentStreak: (studentId: string) => Streak;
  updateStreak: (studentId: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// Initial Mock Data
const INITIAL_COURSES: Course[] = [
  {
    id: 'c1',
    teacher_id: 'teacher-1',
    title: 'Introduction to React',
    description: 'Learn the basics of React, components, and state management.',
    difficulty: 'Beginner',
    estimated_duration: '4 hours',
    created_at: new Date().toISOString(),
    tags: ['React', 'Frontend', 'JavaScript'],
    modules: [
      {
        id: 'm1',
        course_id: 'c1',
        title: 'React Basics',
        description: 'Understanding the core concepts',
        order: 1,
        lessons: [
          {
            id: 'l1',
            module_id: 'm1',
            title: 'What is React?',
            content: 'React is a JavaScript library for building user interfaces...',
            order: 1,
            quiz: [
              { question: "What is React?", options: ["Library", "Framework", "Language"], correctAnswer: 0 }
            ]
          }
        ]
      }
    ]
  }
];

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [progress, setProgress] = useState<LessonProgress[]>([]);
  const [streaks, setStreaks] = useState<Record<string, Streak>>({});
  const [achievements, setAchievements] = useState<Achievement[]>([]);

  const addCourse = (course: Course) => {
    setCourses(prev => [course, ...prev]);
  };

  const enrollInCourse = (studentId: string, courseId: string) => {
    if (enrollments.some(e => e.student_id === studentId && e.course_id === courseId)) return;
    
    const newEnrollment: Enrollment = {
      id: `enr-${Date.now()}`,
      student_id: studentId,
      course_id: courseId,
      enrolled_at: new Date().toISOString(),
      progress_percentage: 0,
      last_accessed_at: new Date().toISOString()
    };
    setEnrollments(prev => [...prev, newEnrollment]);
  };

  const updateStreak = (studentId: string) => {
    setStreaks(prev => {
      const current = prev[studentId] || {
        student_id: studentId,
        current_streak: 0,
        longest_streak: 0,
        last_activity_date: '',
        freeze_available: true
      };

      const today = new Date().toISOString().split('T')[0];
      const lastActive = current.last_activity_date;
      
      // Calculate yesterday
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split('T')[0];

      let newCurrentStreak = current.current_streak;

      if (lastActive === today) {
        // Already active today, do nothing
      } else if (lastActive === yesterdayStr) {
        // Streak continues
        newCurrentStreak += 1;
      } else {
        // Streak broken (unless freeze logic applied, simpler here to reset)
        newCurrentStreak = 1; 
      }

      return {
        ...prev,
        [studentId]: {
          ...current,
          current_streak: newCurrentStreak,
          longest_streak: Math.max(current.longest_streak, newCurrentStreak),
          last_activity_date: today
        }
      };
    });
  };

  const completeLesson = (studentId: string, lessonId: string, courseId: string, score?: number) => {
    // 1. Mark Lesson as Complete
    setProgress(prev => {
      if (prev.some(p => p.student_id === studentId && p.lesson_id === lessonId)) return prev;
      return [...prev, {
        id: `prog-${Date.now()}`,
        student_id: studentId,
        lesson_id: lessonId,
        completed: true,
        completed_at: new Date().toISOString(),
        score
      }];
    });

    // 2. Update Enrollment Progress
    const course = courses.find(c => c.id === courseId);
    if (course) {
      const totalLessons = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);
      
      // We need to count completions including the one we just added
      // Since state update is async, we count explicitly here
      const completedCount = progress.filter(p => 
        // Find progress entries that belong to lessons in this course
        course.modules.some(m => m.lessons.some(l => l.id === p.lesson_id))
        && p.student_id === studentId
      ).length + 1; // +1 for the current one

      const percentage = Math.min(100, Math.round((completedCount / totalLessons) * 100));

      setEnrollments(prev => prev.map(e => 
        e.course_id === courseId && e.student_id === studentId
          ? { ...e, progress_percentage: percentage, last_accessed_at: new Date().toISOString() }
          : e
      ));

      if (percentage === 100) {
        setAchievements(prev => [...prev, {
            id: `ach-${Date.now()}`,
            student_id: studentId,
            type: 'course_complete',
            earned_at: new Date().toISOString(),
            title: 'Course Conqueror',
            icon: 'award'
        }]);
      }
    }

    // 3. Update Streak
    updateStreak(studentId);
  };

  const getStudentStreak = (studentId: string): Streak => {
    return streaks[studentId] || {
      student_id: studentId,
      current_streak: 0,
      longest_streak: 0,
      last_activity_date: '',
      freeze_available: true
    };
  };

  return (
    <DataContext.Provider value={{
      courses,
      enrollments,
      progress,
      streaks,
      achievements,
      addCourse,
      enrollInCourse,
      completeLesson,
      getStudentStreak,
      updateStreak
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) throw new Error('useData must be used within DataProvider');
  return context;
};
