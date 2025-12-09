import React, { createContext, useContext, useState, ReactNode } from 'react';
import { User, UserRole } from '../types';

interface AuthContextType {
  user: User | null;
  login: (role: UserRole) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock Users
const TEACHER_USER: User = {
  id: 'teacher-1',
  email: 'teacher@lumina.edu',
  name: 'Sarah Prof',
  role: 'teacher',
  avatar_url: 'https://picsum.photos/id/64/200/200',
};

const STUDENT_USER: User = {
  id: 'student-1',
  email: 'alex@student.edu',
  name: 'Alex Learner',
  role: 'student',
  avatar_url: 'https://picsum.photos/id/237/200/200',
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = (role: UserRole) => {
    setIsLoading(true);
    // Simulate API delay
    setTimeout(() => {
      setUser(role === 'teacher' ? TEACHER_USER : STUDENT_USER);
      setIsLoading(false);
    }, 800);
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
