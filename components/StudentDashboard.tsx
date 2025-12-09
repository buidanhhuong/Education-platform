import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { Course, Lesson, Module } from '../types';
import { PlayCircle, CheckCircle, Clock, Flame, Award, ChevronRight, BookOpen, Lock } from 'lucide-react';

const StudentDashboard: React.FC = () => {
  const { courses, enrollments, enrollInCourse, getStudentStreak, progress, completeLesson } = useData();
  const { user } = useAuth();
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  if (!user) return null;

  const streak = getStudentStreak(user.id);
  const myEnrollments = enrollments.filter(e => e.student_id === user.id);

  // -- Render Functions --

  const handleEnroll = (courseId: string) => {
    enrollInCourse(user.id, courseId);
    setActiveCourseId(courseId);
  };

  const startLesson = (lesson: Lesson) => {
    setActiveLesson(lesson);
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const submitQuiz = () => {
    if (!activeLesson || !activeLesson.quiz) return;
    
    // Calculate score
    let correct = 0;
    activeLesson.quiz.forEach((q, idx) => {
      if (quizAnswers[idx] === q.correctAnswer) correct++;
    });
    
    const score = Math.round((correct / activeLesson.quiz.length) * 100);
    setQuizSubmitted(true);
    
    // Complete lesson if score > 50 (passing)
    if (score >= 50) {
      if (activeCourseId) {
        completeLesson(user.id, activeLesson.id, activeCourseId, score);
      }
    }
  };

  // 1. LESSON VIEW
  if (activeLesson) {
    const isCompleted = progress.some(p => p.lesson_id === activeLesson.id && p.student_id === user.id && p.completed);

    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
            <button onClick={() => setActiveLesson(null)} className="text-sm text-indigo-600 hover:underline mb-4">← Back to Course</button>
            <h1 className="text-3xl font-bold text-gray-900 mb-6">{activeLesson.title}</h1>
            
            <div className="prose max-w-none text-gray-700 mb-8 whitespace-pre-wrap">
              {activeLesson.content}
            </div>

            {activeLesson.quiz && activeLesson.quiz.length > 0 && (
              <div className="mt-8 border-t pt-8">
                <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-indigo-600" /> Knowledge Check
                </h3>
                <div className="space-y-6">
                  {activeLesson.quiz.map((q, qIdx) => (
                    <div key={qIdx} className="bg-gray-50 p-4 rounded-lg">
                      <p className="font-medium mb-3">{q.question}</p>
                      <div className="space-y-2">
                        {q.options.map((opt, oIdx) => (
                          <label key={oIdx} className={`flex items-center gap-3 p-3 rounded border cursor-pointer transition-colors ${
                            quizSubmitted 
                              ? oIdx === q.correctAnswer 
                                ? 'bg-green-100 border-green-300' 
                                : quizAnswers[qIdx] === oIdx 
                                  ? 'bg-red-50 border-red-200'
                                  : 'bg-white border-gray-200'
                              : quizAnswers[qIdx] === oIdx 
                                ? 'bg-indigo-50 border-indigo-300' 
                                : 'bg-white border-gray-200 hover:bg-gray-50'
                          }`}>
                            <input 
                              type="radio" 
                              name={`q-${qIdx}`} 
                              disabled={quizSubmitted}
                              checked={quizAnswers[qIdx] === oIdx}
                              onChange={() => setQuizAnswers(prev => ({...prev, [qIdx]: oIdx}))}
                              className="text-indigo-600 focus:ring-indigo-500"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {!quizSubmitted ? (
                  <button 
                    onClick={submitQuiz}
                    disabled={Object.keys(quizAnswers).length !== activeLesson.quiz.length}
                    className="mt-6 px-6 py-3 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed w-full md:w-auto"
                  >
                    Submit Quiz
                  </button>
                ) : (
                  <div className="mt-6 p-4 bg-gray-100 rounded-lg text-center">
                    <p className="font-bold text-lg">
                      Quiz Completed! 
                    </p>
                    <button 
                      onClick={() => setActiveLesson(null)}
                      className="mt-2 text-indigo-600 font-medium hover:underline"
                    >
                      Return to Course Outline
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 2. COURSE DETAIL VIEW
  if (activeCourseId) {
    const course = courses.find(c => c.id === activeCourseId);
    if (!course) return <div>Course not found</div>;
    
    const enrollment = myEnrollments.find(e => e.course_id === activeCourseId);

    return (
      <div className="space-y-6">
        <button onClick={() => setActiveCourseId(null)} className="text-sm text-gray-500 hover:text-gray-900">← Back to Dashboard</button>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{course.title}</h1>
              <p className="text-gray-600 mt-2 max-w-2xl">{course.description}</p>
              <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
                <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {course.estimated_duration}</span>
                <span className="px-2 py-0.5 bg-gray-100 rounded-full">{course.difficulty}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-indigo-600">{enrollment?.progress_percentage || 0}%</div>
              <div className="text-sm text-gray-500">Complete</div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {course.modules.map((module) => (
            <div key={module.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
                <h3 className="font-semibold text-gray-900">{module.title}</h3>
              </div>
              <div className="divide-y divide-gray-100">
                {module.lessons.map((lesson) => {
                   const isCompleted = progress.some(p => p.lesson_id === lesson.id && p.student_id === user.id && p.completed);
                   return (
                    <button 
                      key={lesson.id}
                      onClick={() => startLesson(lesson)}
                      className="w-full text-left px-6 py-4 hover:bg-indigo-50 transition-colors flex items-center justify-between group"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center ${isCompleted ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                          {isCompleted ? <CheckCircle className="h-5 w-5" /> : <PlayCircle className="h-5 w-5" />}
                        </div>
                        <span className={`font-medium ${isCompleted ? 'text-gray-500' : 'text-gray-900'}`}>{lesson.title}</span>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-300 group-hover:text-indigo-400" />
                    </button>
                   );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 3. DASHBOARD VIEW (DEFAULT)
  return (
    <div className="space-y-8">
      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-orange-400 to-red-500 rounded-xl p-6 text-white shadow-lg relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-white/90 font-medium">Current Streak</h3>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-4xl font-bold">{streak.current_streak}</span>
              <span className="text-sm opacity-90">days</span>
            </div>
            <p className="text-xs mt-2 text-white/80">Keep learning to increase your streak!</p>
          </div>
          <Flame className="absolute right-[-20px] bottom-[-20px] h-32 w-32 text-white/20 rotate-12" />
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="bg-indigo-100 p-3 rounded-full">
            <BookOpen className="h-8 w-8 text-indigo-600" />
          </div>
          <div>
            <h3 className="text-gray-500 font-medium">Courses Enrolled</h3>
            <p className="text-2xl font-bold text-gray-900">{myEnrollments.length}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm flex items-center gap-4">
          <div className="bg-green-100 p-3 rounded-full">
            <Award className="h-8 w-8 text-green-600" />
          </div>
          <div>
            <h3 className="text-gray-500 font-medium">Lessons Completed</h3>
            <p className="text-2xl font-bold text-gray-900">
               {progress.filter(p => p.student_id === user.id && p.completed).length}
            </p>
          </div>
        </div>
      </div>

      {/* Course List */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4">Available Courses</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map(course => {
            const isEnrolled = myEnrollments.some(e => e.course_id === course.id);
            const enrollment = myEnrollments.find(e => e.course_id === course.id);

            return (
              <div key={course.id} className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all flex flex-col h-full">
                <div className="p-6 flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <span className="px-2 py-1 bg-blue-50 text-blue-700 text-xs font-semibold rounded">{course.difficulty}</span>
                    <span className="text-xs text-gray-500">{course.estimated_duration}</span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{course.title}</h3>
                  <p className="text-gray-600 text-sm line-clamp-3 mb-4">{course.description}</p>
                  <div className="flex flex-wrap gap-2">
                    {course.tags.slice(0, 3).map(tag => (
                      <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">#{tag}</span>
                    ))}
                  </div>
                </div>
                
                <div className="p-4 border-t border-gray-100 bg-gray-50 rounded-b-xl">
                  {isEnrolled ? (
                    <div className="w-full">
                      <div className="flex justify-between text-xs mb-1 font-medium text-gray-600">
                        <span>Progress</span>
                        <span>{enrollment?.progress_percentage}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                        <div className="bg-indigo-600 h-2 rounded-full transition-all duration-500" style={{ width: `${enrollment?.progress_percentage}%` }}></div>
                      </div>
                      <button 
                        onClick={() => setActiveCourseId(course.id)}
                        className="w-full py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
                      >
                        Continue Learning
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => handleEnroll(course.id)}
                      className="w-full py-2 bg-white border border-indigo-600 text-indigo-600 rounded-lg text-sm font-medium hover:bg-indigo-50"
                    >
                      Enroll Now
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
