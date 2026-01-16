
export interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

export interface FinancialGoal {
  id: string;
  name: string;
  amount: number;
  image: string | null;
  createdAt: number;
}

export interface Habit {
  id: string;
  label: string;
}

export interface HabitCompletion {
  [date: string]: {
    [habitId: string]: boolean;
  };
}

export interface Reminder {
  id: string;
  text: string;
  dateTime: string;
  notified: boolean;
}

export interface FutureGoal {
  id: string;
  text: string;
}

export interface UserData {
  name: string;
  tasks: Task[];
  financialGoals: FinancialGoal[];
  habits: HabitCompletion;
  reminders: Reminder[];
  futureGoals: FutureGoal[];
  lastLogin: string;
}

export enum AppSection {
  HOME = 'HOME',
  TASKS = 'TASKS',
  FINANCIAL = 'FINANCIAL',
  HABITS = 'HABITS',
  REMINDERS = 'REMINDERS',
  FUTURE = 'FUTURE',
  PROGRESS = 'PROGRESS'
}
