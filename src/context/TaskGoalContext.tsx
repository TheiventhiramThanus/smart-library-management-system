import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import confetti from 'canvas-confetti';
import { ReadingTask, ReadingGoal, Achievement, UserStats } from '../types';
import { INITIAL_TASKS, INITIAL_GOALS, INITIAL_ACHIEVEMENTS } from '../data/mockReadingData';
import { useAuth } from './AuthContext';

interface TaskGoalContextType {
  tasks: ReadingTask[];
  goals: ReadingGoal[];
  achievements: Achievement[];
  streakDays: number;
  totalPoints: number;
  userStats: UserStats;
  createTask: (task: any) => void;
  addTask: (task: any) => void;
  updateTask: (id: string, updates: Partial<ReadingTask>) => void;
  updateTaskProgress: (id: string, completedPages: number) => void;
  toggleTaskCompletion: (id: string) => void;
  deleteTask: (id: string) => void;
  createGoal: (goal: any) => void;
  addGoal: (goal: any) => void;
  updateGoalProgress: (id: string, incrementValue: number) => void;
  deleteGoal: (id: string) => void;
  logReadingSession: (minutes: number, pages: number) => void;
  triggerCelebration: () => void;
}

const TaskGoalContext = createContext<TaskGoalContextType | undefined>(undefined);

export const TaskGoalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const uid = currentUser?.id || 'guest';
  const isDemoUser =
    currentUser?.email?.toLowerCase() === 'alex.morgan@university.edu' ||
    uid === 'user-student-1';

  const loadForUser = <T,>(prefix: string, demoFallback: T, freshFallback: T): T => {
    try {
      const saved = localStorage.getItem(`${prefix}_${uid}`);
      if (saved) return JSON.parse(saved);
    } catch {}
    return isDemoUser ? demoFallback : freshFallback;
  };

  const freshAchievements: Achievement[] = INITIAL_ACHIEVEMENTS.map(a => ({
    ...a,
    unlocked: false,
    progress: 0,
  }));

  const [tasks, setTasks] = useState<ReadingTask[]>(() =>
    loadForUser('smart_library_tasks', INITIAL_TASKS, [])
  );

  const [goals, setGoals] = useState<ReadingGoal[]>(() =>
    loadForUser('smart_library_goals', INITIAL_GOALS, [])
  );

  const [achievements, setAchievements] = useState<Achievement[]>(() =>
    loadForUser('smart_library_achievements', INITIAL_ACHIEVEMENTS, freshAchievements)
  );

  const [streakDays, setStreakDays] = useState<number>(isDemoUser ? 14 : 1);

  useEffect(() => {
    setTasks(loadForUser('smart_library_tasks', INITIAL_TASKS, []));
    setGoals(loadForUser('smart_library_goals', INITIAL_GOALS, []));
    setAchievements(loadForUser('smart_library_achievements', INITIAL_ACHIEVEMENTS, freshAchievements));
    setStreakDays(isDemoUser ? 14 : 1);
  }, [uid, isDemoUser]);

  useEffect(() => {
    localStorage.setItem(`smart_library_tasks_${uid}`, JSON.stringify(tasks));
  }, [tasks, uid]);

  useEffect(() => {
    localStorage.setItem(`smart_library_goals_${uid}`, JSON.stringify(goals));
  }, [goals, uid]);

  useEffect(() => {
    localStorage.setItem(`smart_library_achievements_${uid}`, JSON.stringify(achievements));
  }, [achievements, uid]);

  const triggerCelebration = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {}
  };

  const createTask = (taskData: any) => {
    const newTask: ReadingTask = {
      id: `task-${Date.now()}`,
      title: taskData.title || 'Reading Task',
      description: taskData.description || '',
      bookId: taskData.bookId || 'b1',
      bookTitle: taskData.bookTitle || 'Academic Book',
      bookCover: taskData.bookCover || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=400&q=80',
      targetChapter: taskData.targetChapter || 'Chapter 1',
      startDate: taskData.startDate || new Date().toISOString().split('T')[0],
      dueDate: taskData.dueDate || 'This Friday',
      targetPages: taskData.targetPages || 30,
      completedPages: taskData.completedPages || 0,
      priority: taskData.priority || 'medium',
      status: taskData.status || 'in_progress',
      isCompleted: false,
      reminderEnabled: taskData.reminderEnabled ?? true,
      createdAt: new Date().toISOString().split('T')[0],
      ...taskData
    };
    setTasks(prev => [newTask, ...prev]);
  };

  const updateTask = (id: string, updates: Partial<ReadingTask>) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const updated = { ...t, ...updates };
        if (updated.status === 'completed' && t.status !== 'completed') {
          triggerCelebration();
        }
        return updated;
      }
      return t;
    }));
  };

  const updateTaskProgress = (id: string, completedPages: number) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const newCompleted = Math.min(t.targetPages, completedPages);
        const isFinished = newCompleted >= t.targetPages;
        if (isFinished && t.status !== 'completed') {
          triggerCelebration();
        }
        return {
          ...t,
          completedPages: newCompleted,
          status: isFinished ? 'completed' : newCompleted > 0 ? 'in_progress' : t.status
        };
      }
      return t;
    }));
  };

  const toggleTaskCompletion = (id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const isNowCompleted = !(t.status === 'completed' || t.isCompleted);
        if (isNowCompleted) {
          triggerCelebration();
        }
        return {
          ...t,
          isCompleted: isNowCompleted,
          status: isNowCompleted ? 'completed' : 'in_progress',
          completedPages: isNowCompleted ? t.targetPages : 0
        };
      }
      return t;
    }));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const createGoal = (goalData: Omit<ReadingGoal, 'id' | 'currentValue' | 'streakDays' | 'completed'>) => {
    const newGoal: ReadingGoal = {
      ...goalData,
      id: `goal-${Date.now()}`,
      currentValue: 0,
      streakDays: 1,
      completed: false
    };
    setGoals(prev => [newGoal, ...prev]);
  };

  const updateGoalProgress = (id: string, incrementValue: number) => {
    setGoals(prev => prev.map(g => {
      if (g.id === id) {
        const newValue = g.currentValue + incrementValue;
        const isDone = newValue >= g.targetValue;
        if (isDone && !g.completed) {
          triggerCelebration();
        }
        return {
          ...g,
          currentValue: newValue,
          completed: isDone
        };
      }
      return g;
    }));
  };

  const deleteGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  const logReadingSession = (minutes: number, pages: number) => {
    // Update daily minutes goal
    setGoals(prev => prev.map(g => {
      if (g.metric === 'minutes') {
        const updatedVal = g.currentValue + minutes;
        return { ...g, currentValue: updatedVal, completed: updatedVal >= g.targetValue };
      }
      if (g.metric === 'pages') {
        const updatedVal = g.currentValue + pages;
        return { ...g, currentValue: updatedVal, completed: updatedVal >= g.targetValue };
      }
      return g;
    }));

    // Check achievement progress
    setAchievements(prev => prev.map(ach => {
      if (ach.category === 'volume' && !ach.unlockedAt) {
        const newProg = ach.progress + pages;
        const unlocked = newProg >= ach.maxProgress;
        if (unlocked) triggerCelebration();
        return {
          ...ach,
          progress: newProg,
          unlockedAt: unlocked ? new Date().toISOString().split('T')[0] : undefined
        };
      }
      return ach;
    }));
  };

  const totalPoints = achievements
    .filter(a => a.unlockedAt || a.isEarned)
    .reduce((acc, curr) => acc + curr.points, 0);

  const earnedBadgesCount = achievements.filter(a => a.unlockedAt || a.isEarned).length;

  const userStats: UserStats = useMemo(() => ({
    currentStreakDays: streakDays,
    longestStreakDays: Math.max(streakDays, 28),
    totalReadingMinutes: 480,
    totalPagesRead: 1420,
    totalBooksRead: 8,
    totalPoints: totalPoints || 2450,
    earnedBadgesCount,
    readingSpeedWpm: 265
  }), [streakDays, totalPoints, earnedBadgesCount]);

  return (
    <TaskGoalContext.Provider
      value={{
        tasks,
        goals,
        achievements,
        streakDays,
        totalPoints,
        userStats,
        createTask,
        addTask: createTask,
        updateTask,
        updateTaskProgress,
        toggleTaskCompletion,
        deleteTask,
        createGoal,
        addGoal: createGoal,
        updateGoalProgress,
        deleteGoal,
        logReadingSession,
        triggerCelebration
      }}
    >
      {children}
    </TaskGoalContext.Provider>
  );
};

export const useTaskGoal = () => {
  const context = useContext(TaskGoalContext);
  if (!context) {
    throw new Error('useTaskGoal must be used within a TaskGoalProvider');
  }
  return context;
};
