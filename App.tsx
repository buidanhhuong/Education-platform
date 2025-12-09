import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import Layout from './components/Layout';
import Login from './components/Login';
import CourseGenerator from './components/CourseGenerator';
import StudentDashboard from './components/StudentDashboard';
import TeacherAnalytics from './components/TeacherAnalytics';
import { LayoutDashboard, PlusCircle } from 'lucide-react';

const AppContent: React.FC = () => {
  const { user } = useAuth();
  const [teacherTab, setTeacherTab] = useState<'create' | 'analytics'>('create');

  if (!user) {
    return <Login />;
  }

  return (
    <Layout>
      {user.role === 'teacher' ? (
        <div className="space-y-6">
          <div className="flex gap-4 border-b border-gray-200 pb-1">
            <button
              onClick={() => setTeacherTab('create')}
              className={`pb-3 px-1 flex items-center gap-2 font-medium text-sm transition-colors border-b-2 ${
                teacherTab === 'create' 
                  ? 'border-indigo-600 text-indigo-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <PlusCircle className="h-4 w-4" />
              Create Course
            </button>
            <button
              onClick={() => setTeacherTab('analytics')}
              className={`pb-3 px-1 flex items-center gap-2 font-medium text-sm transition-colors border-b-2 ${
                teacherTab === 'analytics' 
                  ? 'border-indigo-600 text-indigo-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              Analytics
            </button>
          </div>

          <div className="animate-fade-in">
            {teacherTab === 'create' ? <CourseGenerator /> : <TeacherAnalytics />}
          </div>
        </div>
      ) : (
        <StudentDashboard />
      )}
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <DataProvider>
        <AppContent />
      </DataProvider>
    </AuthProvider>
  );
};

export default App;