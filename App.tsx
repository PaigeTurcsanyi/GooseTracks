import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Schedule } from './components/Schedule';
import { Courses } from './components/Courses';
import { Grades } from './components/Grades';
import { Events } from './components/Events';
import { Assignments } from './components/Assignments';
import { AppData, Course, ScheduleEvent, Assignment } from './types';

// Mock Initial Data
const INITIAL_DATA: AppData = {
  courses: [
    { 
      id: '1', code: 'CS 136', name: 'Elementary Algorithm Design and Data Abstraction', color: '#F59E0B', credits: 0.5,
      gradeItems: [
        { id: '101', name: 'Midterm', weight: 25, score: 78, total: 100 },
        { id: '102', name: 'Assignment 1', weight: 5, score: 95, total: 100 },
        { id: '103', name: 'Assignment 2', weight: 5, score: 88, total: 100 },
      ]
    },
    { 
      id: '2', code: 'MATH 136', name: 'Linear Algebra 1', color: '#EC4899', credits: 0.5,
      gradeItems: [
        { id: '201', name: 'Quiz 1', weight: 10, score: 9, total: 10 },
      ]
    },
    { 
      id: '3', code: 'SPCOM 223', name: 'Public Speaking', color: '#3B82F6', credits: 0.5,
      gradeItems: []
    }
  ],
  schedule: [
    { id: 's1', title: 'CS 136 Lecture', day: 'Mon', startTime: '08:30', endTime: '09:50', type: 'Lecture', location: 'MC 2035', courseId: '1' },
    { id: 's2', title: 'MATH 136 Lecture', day: 'Mon', startTime: '10:30', endTime: '11:20', type: 'Lecture', location: 'DC 1350', courseId: '2' },
    { id: 's3', title: 'CS 136 Lab', day: 'Tue', startTime: '14:30', endTime: '15:20', type: 'Lab', location: 'MC 3022', courseId: '1' },
    { id: 's4', title: 'Hack the North', day: 'Fri', startTime: '18:00', endTime: '22:00', type: 'Event', location: 'E7 Engineering' },
    { id: 's5', title: 'SPCOM 223', day: 'Thu', startTime: '13:00', endTime: '14:20', type: 'Lecture', location: 'AL 116', courseId: '3' },
  ],
  assignments: [
    { id: 'a1', title: 'A3 - Pointers', courseId: '1', dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0], completed: false },
    { id: 'a2', title: 'Matrices Problem Set', courseId: '2', dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0], completed: false },
  ]
};

const App: React.FC = () => {
  // Load from local storage or use initial
  const [data, setData] = useState<AppData>(() => {
    const saved = localStorage.getItem('goosetracks-data');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            
            // SANITIZATION: Ensure data integrity on load
            if (!parsed.assignments) parsed.assignments = [];
            if (!parsed.courses) parsed.courses = [];
            
            // Ensure schedule exists and every item has an ID
            if (!parsed.schedule) {
                parsed.schedule = [];
            } else {
                parsed.schedule = parsed.schedule.map((s: any, idx: number) => ({
                    ...s,
                    // Fallback ID if missing to ensure it can be deleted later
                    id: s.id ? String(s.id) : `restored-${idx}-${Date.now()}`
                }));
            }

            return parsed;
        } catch (e) {
            console.error("Failed to parse local storage", e);
            return INITIAL_DATA;
        }
    }
    return INITIAL_DATA;
  });

  useEffect(() => {
    localStorage.setItem('goosetracks-data', JSON.stringify(data));
  }, [data]);

  const addCourse = (newCourse: Course) => {
    setData(prev => ({
      ...prev,
      courses: [...prev.courses, newCourse]
    }));
  };

  const updateCourse = (updatedCourse: Course) => {
    setData(prev => {
        const targetId = String(updatedCourse.id).trim();
        
        return {
          ...prev,
          courses: prev.courses.map(c => {
              const currentId = c.id ? String(c.id).trim() : '';
              return currentId === targetId ? updatedCourse : c;
          })
        };
    });
  };

  const deleteCourse = (id: string) => {
    console.log("Delete course requested for ID:", id);
    if (!id) {
        console.error("Attempted to delete course with no ID");
        return;
    }

    setData(prev => {
        const targetId = String(id).trim();
        
        return {
          ...prev,
          courses: prev.courses.filter(c => {
              const currentId = c.id ? String(c.id).trim() : '';
              return currentId !== targetId;
          }),
          schedule: prev.schedule.filter(s => {
              const currentCourseId = s.courseId ? String(s.courseId).trim() : '';
              return currentCourseId !== targetId;
          }),
          assignments: prev.assignments.filter(a => {
              const currentCourseId = a.courseId ? String(a.courseId).trim() : '';
              return currentCourseId !== targetId;
          })
        };
    });
  };

  const addScheduleEvent = (event: ScheduleEvent) => {
    setData(prev => ({
      ...prev,
      schedule: [...prev.schedule, event]
    }));
  };

  const updateScheduleEvent = (event: ScheduleEvent) => {
    setData(prev => {
        const targetId = String(event.id).trim();
        
        return {
          ...prev,
          schedule: prev.schedule.map(s => {
              const currentId = s.id ? String(s.id).trim() : '';
              return currentId === targetId ? event : s;
          })
        };
    });
  };

  const deleteScheduleEvent = (id: string) => {
    console.log("Delete requested for ID:", id);
    if (!id) {
        console.error("Attempted to delete event with no ID");
        return;
    }

    setData(prev => {
        const targetId = String(id).trim();
        // Filter out the item with the matching ID.
        // Also safeguard against items with null/undefined IDs in the state.
        const updatedSchedule = prev.schedule.filter(s => {
            const currentId = s.id ? String(s.id).trim() : '';
            return currentId !== targetId;
        });

        return {
          ...prev,
          schedule: updatedSchedule
        };
    });
  };

  const addAssignment = (assignment: Assignment) => {
    setData(prev => ({
        ...prev,
        assignments: [...prev.assignments, assignment]
    }));
  };

  const updateAssignment = (assignment: Assignment) => {
    setData(prev => {
        const targetId = String(assignment.id).trim();
        
        return {
          ...prev,
          assignments: prev.assignments.map(a => {
              const currentId = a.id ? String(a.id).trim() : '';
              return currentId === targetId ? assignment : a;
          })
        };
    });
  };

  const deleteAssignment = (id: string) => {
    console.log("Delete assignment requested for ID:", id);
    if (!id) {
        console.error("Attempted to delete assignment with no ID");
        return;
    }

    setData(prev => {
        const targetId = String(id).trim();
        
        return {
          ...prev,
          assignments: prev.assignments.filter(a => {
              const currentId = a.id ? String(a.id).trim() : '';
              return currentId !== targetId;
          })
        };
    });
  };

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout data={data} />}>
          <Route index element={<Dashboard data={data} />} />
          <Route 
            path="schedule" 
            element={
              <Schedule 
                data={data} 
                onAddEvent={addScheduleEvent}
                onUpdateEvent={updateScheduleEvent}
                onDeleteEvent={deleteScheduleEvent}
              />
            } 
          />
          <Route 
            path="assignments" 
            element={
                <Assignments 
                   data={data}
                   onAddAssignment={addAssignment}
                   onUpdateAssignment={updateAssignment}
                   onDeleteAssignment={deleteAssignment}
                />
            } 
          />
          <Route 
            path="courses" 
            element={
              <Courses 
                data={data} 
                onAddCourse={addCourse} 
                onUpdateCourse={updateCourse} 
                onDeleteCourse={deleteCourse} 
              />
            } 
          />
          <Route 
            path="grades" 
            element={<Grades data={data} onUpdateCourse={updateCourse} />} 
          />
          <Route 
            path="events" 
            element={
              <Events 
                data={data} 
                onAddEvent={addScheduleEvent}
                onUpdateEvent={updateScheduleEvent}
                onDeleteEvent={deleteScheduleEvent}
              />
            } 
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
};

export default App;