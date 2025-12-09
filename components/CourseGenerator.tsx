import React, { useState } from 'react';
import { generateCourse } from '../services/geminiService';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { Loader2, Sparkles, Plus, Book, Save, Eye } from 'lucide-react';
import { Course } from '../types';

const CourseGenerator: React.FC = () => {
  const { addCourse } = useData();
  const { user } = useAuth();
  
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('');
  const [difficulty, setDifficulty] = useState('Beginner');
  const [loading, setLoading] = useState(false);
  const [generatedCourse, setGeneratedCourse] = useState<any>(null);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState<'form' | 'preview'>('form');

  const handleGenerate = async () => {
    if (!topic || !audience) return;
    setLoading(true);
    setError('');
    
    try {
      const apiKey = process.env.API_KEY || ''; // Will rely on environment variable being available
      if (!apiKey) {
        throw new Error("API Key configuration missing");
      }
      
      const courseData = await generateCourse(topic, audience, difficulty, apiKey);
      setGeneratedCourse(courseData);
      setViewMode('preview');
    } catch (err: any) {
      setError(err.message || "Failed to generate course. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!generatedCourse || !user) return;

    // Transform raw JSON to strictly typed Course object (assign IDs)
    const newCourse: Course = {
      id: `c-${Date.now()}`,
      teacher_id: user.id,
      title: generatedCourse.title,
      description: generatedCourse.description,
      difficulty: difficulty as any,
      estimated_duration: generatedCourse.estimated_duration,
      created_at: new Date().toISOString(),
      tags: generatedCourse.tags || [],
      modules: generatedCourse.modules.map((m: any, mIdx: number) => ({
        id: `m-${Date.now()}-${mIdx}`,
        course_id: `c-${Date.now()}`,
        title: m.title,
        description: m.description,
        order: mIdx + 1,
        lessons: m.lessons.map((l: any, lIdx: number) => ({
          id: `l-${Date.now()}-${mIdx}-${lIdx}`,
          module_id: `m-${Date.now()}-${mIdx}`,
          title: l.title,
          content: l.content,
          order: lIdx + 1,
          quiz: l.quiz
        }))
      }))
    };

    addCourse(newCourse);
    setGeneratedCourse(null);
    setTopic('');
    setAudience('');
    setViewMode('form');
    alert("Course saved successfully!");
  };

  if (viewMode === 'preview' && generatedCourse) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 animate-fade-in">
        <div className="flex justify-between items-start mb-6">
          <div>
            <span className="inline-block px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold mb-2">Generated Draft</span>
            <h2 className="text-2xl font-bold text-gray-900">{generatedCourse.title}</h2>
            <p className="text-gray-600 mt-1">{generatedCourse.description}</p>
          </div>
          <div className="flex gap-2">
             <button 
              onClick={() => setViewMode('form')}
              className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
            >
              Back to Edit
            </button>
            <button 
              onClick={handleSave}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2"
            >
              <Save className="h-4 w-4" /> Save Course
            </button>
          </div>
        </div>

        <div className="space-y-6">
          {generatedCourse.modules.map((mod: any, idx: number) => (
            <div key={idx} className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-bold text-lg text-indigo-900">Module {idx + 1}: {mod.title}</h3>
              <p className="text-sm text-gray-500 mb-4">{mod.description}</p>
              <div className="space-y-2">
                {mod.lessons.map((lesson: any, lIdx: number) => (
                  <div key={lIdx} className="flex items-center gap-3 p-2 bg-gray-50 rounded text-sm">
                    <span className="bg-white border border-gray-200 h-6 w-6 flex items-center justify-center rounded-full text-xs font-mono">
                      {lIdx + 1}
                    </span>
                    <span>{lesson.title}</span>
                    {lesson.quiz && <span className="ml-auto text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded">Quiz Included</span>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-indigo-100 rounded-lg">
          <Sparkles className="h-6 w-6 text-indigo-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">AI Course Generator</h2>
          <p className="text-sm text-gray-500">Create comprehensive courses in seconds using Gemini 2.5</p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Course Topic</label>
          <input 
            type="text" 
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Advanced TypeScript Patterns, Photosynthesis, World War II"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience</label>
            <input 
              type="text" 
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="e.g. High School Students, Junior Developers"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty</label>
            <select 
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>
        </div>

        {error && (
          <div className="p-4 bg-red-50 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="pt-4">
          <button 
            onClick={handleGenerate}
            disabled={loading || !topic || !audience}
            className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-medium shadow-sm hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" /> Generating Course Structure...
              </>
            ) : (
              <>
                <Sparkles className="h-5 w-5" /> Generate with Gemini AI
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CourseGenerator;
