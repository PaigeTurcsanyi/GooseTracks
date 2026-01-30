export interface GradeItem {
  id: string;
  name: string;
  weight: number; // Percentage
  score?: number; // Actual score if graded
  total?: number; // Out of
}

export interface Course {
  id: string;
  code: string; // e.g., CS 135
  name: string;
  color: string;
  instructor?: string;
  location?: string;
  credits: number;
  gradeItems: GradeItem[];
}

export interface ScheduleEvent {
  id: string;
  courseId?: string; // If null, it's an extra event
  title: string;
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  startTime: string; // HH:mm 24h format
  endTime: string; // HH:mm 24h format
  location?: string;
  type: 'Lecture' | 'Tutorial' | 'Lab' | 'Exam' | 'Event' | 'Study';
}

export interface Assignment {
  id: string;
  title: string;
  courseId?: string;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
}

export interface AppData {
  courses: Course[];
  schedule: ScheduleEvent[];
  assignments: Assignment[];
}

export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export const DAYS: DayOfWeek[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
