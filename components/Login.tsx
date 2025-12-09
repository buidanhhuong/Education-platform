import React from 'react';
import { useAuth } from '../context/AuthContext';
import { GraduationCap, Users, BookOpen, Loader2 } from 'lucide-react';

const Login: React.FC = () => {
  const { login, isLoading } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="p-8 text-center bg-indigo-50">
          <div className="inline-flex bg-indigo-600 p-3 rounded-xl mb-4 shadow-lg">
            <GraduationCap className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Lumina Learning AI</h1>
          <p className="text-gray-600 mt-2">Sign in to start your educational journey</p>
        </div>
        
        <div className="p-8 space-y-4">
          <button
            onClick={() => login('teacher')}
            disabled={isLoading}
            className="w-full group p-4 border-2 border-indigo-100 hover:border-indigo-600 rounded-xl transition-all hover:shadow-md bg-white text-left flex items-center gap-4"
          >
            <div className="p-3 bg-indigo-100 rounded-lg group-hover:bg-indigo-600 transition-colors">
              <Users className="h-6 w-6 text-indigo-600 group-hover:text-white" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Teacher Portal</h3>
              <p className="text-sm text-gray-500">Create courses with Gemini AI</p>
            </div>
          </button>

          <button
            onClick={() => login('student')}
            disabled={isLoading}
            className="w-full group p-4 border-2 border-purple-100 hover:border-purple-600 rounded-xl transition-all hover:shadow-md bg-white text-left flex items-center gap-4"
          >
            <div className="p-3 bg-purple-100 rounded-lg group-hover:bg-purple-600 transition-colors">
              <BookOpen className="h-6 w-6 text-purple-600 group-hover:text-white" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Student Portal</h3>
              <p className="text-sm text-gray-500">Access courses and track progress</p>
            </div>
          </button>

          {isLoading && (
            <div className="flex items-center justify-center gap-2 text-gray-500 py-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Signing in...</span>
            </div>
          )}
        </div>
        
        <div className="px-8 py-4 bg-gray-50 text-center text-xs text-gray-400">
          Powered by Google Gemini 2.0 Flash
        </div>
      </div>
    </div>
  );
};

export default Login;