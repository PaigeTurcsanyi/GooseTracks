import React, { useState } from 'react';
import { AppData, Course, GradeItem } from '../types';
import { Plus, Trash2, Check } from 'lucide-react';

interface GradesProps {
  data: AppData;
  onUpdateCourse: (course: Course) => void;
}

export const Grades: React.FC<GradesProps> = ({ data, onUpdateCourse }) => {
  const [selectedCourseId, setSelectedCourseId] = useState<string>(data.courses[0]?.id || '');

  const selectedCourse = data.courses.find(c => c.id === selectedCourseId);

  const calculateTotal = (course: Course) => {
    let total = 0;
    let weight = 0;
    course.gradeItems.forEach(item => {
        if (item.score !== undefined && item.total !== undefined) {
            total += (item.score / item.total) * item.weight;
            weight += item.weight;
        }
    });
    // Return current average scaled to 100 if weights don't sum to 100 yet
    if (weight === 0) return 0;
    return ((total / weight) * 100).toFixed(1);
  };

  const handleAddGradeItem = (courseId: string) => {
      const course = data.courses.find(c => c.id === courseId);
      if (!course) return;

      const newItem: GradeItem = {
          id: Date.now().toString(),
          name: 'New Assignment',
          weight: 10,
          total: 100
      };

      onUpdateCourse({
          ...course,
          gradeItems: [...course.gradeItems, newItem]
      });
  };

  const handleUpdateItem = (courseId: string, itemId: string, updates: Partial<GradeItem>) => {
      const course = data.courses.find(c => c.id === courseId);
      if (!course) return;
      
      const newItems = course.gradeItems.map(item => 
          item.id === itemId ? { ...item, ...updates } : item
      );
      
      onUpdateCourse({ ...course, gradeItems: newItems });
  };

  const handleDeleteItem = (courseId: string, itemId: string) => {
      const course = data.courses.find(c => c.id === courseId);
      if (!course) return;

      const newItems = course.gradeItems.filter(item => item.id !== itemId);
      onUpdateCourse({ ...course, gradeItems: newItems });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-140px)]">
       {/* Sidebar List of Courses */}
       <div className="lg:col-span-1 bg-[#1E1E1E] rounded-2xl border border-gray-800 p-4 flex flex-col h-full overflow-hidden">
           <h3 className="text-xl font-bold text-white mb-4 px-2">Select Course</h3>
           <div className="space-y-2 overflow-y-auto flex-1 pr-2">
               {data.courses.map(course => (
                   <button
                        key={course.id}
                        onClick={() => setSelectedCourseId(course.id)}
                        className={`w-full text-left p-4 rounded-xl transition-all border ${
                            selectedCourseId === course.id 
                            ? 'bg-yellow-500/10 border-yellow-500 text-yellow-500' 
                            : 'bg-[#121212] border-gray-800 text-gray-400 hover:border-gray-600'
                        }`}
                   >
                       <div className="flex justify-between items-center mb-1">
                           <span className="font-bold">{course.code}</span>
                           <span className="text-sm font-mono">{calculateTotal(course)}%</span>
                       </div>
                       <div className="text-xs opacity-70 truncate">{course.name}</div>
                   </button>
               ))}
           </div>
       </div>

       {/* Detail View */}
       <div className="lg:col-span-2 flex flex-col h-full">
            {selectedCourse ? (
                <>
                    <div className="flex justify-between items-end mb-6">
                        <div>
                            <h2 className="text-3xl font-bold text-white">{selectedCourse.code}</h2>
                            <p className="text-gray-400">{selectedCourse.name}</p>
                        </div>
                        <div className="text-right">
                            <div className="text-sm text-gray-400">Current Average</div>
                            <div className={`text-4xl font-bold ${
                                Number(calculateTotal(selectedCourse)) >= 80 ? 'text-green-400' :
                                Number(calculateTotal(selectedCourse)) >= 60 ? 'text-yellow-400' : 'text-red-400'
                            }`}>
                                {calculateTotal(selectedCourse)}%
                            </div>
                        </div>
                    </div>

                    <div className="bg-[#1E1E1E] rounded-2xl border border-gray-800 flex-1 flex flex-col overflow-hidden">
                        <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-[#181818]">
                            <h3 className="font-semibold text-white">Assessment Breakdown</h3>
                            <button 
                                onClick={() => handleAddGradeItem(selectedCourse.id)}
                                className="flex items-center gap-1 text-xs bg-yellow-500/10 text-yellow-500 px-3 py-1.5 rounded-lg hover:bg-yellow-500/20"
                            >
                                <Plus size={14} /> Add Item
                            </button>
                        </div>
                        
                        <div className="overflow-y-auto flex-1 p-4 space-y-3">
                            {selectedCourse.gradeItems.map(item => (
                                <div key={item.id} className="grid grid-cols-12 gap-4 items-center bg-[#121212] p-3 rounded-lg border border-gray-800 group">
                                    <div className="col-span-4">
                                        <input 
                                            type="text" 
                                            value={item.name}
                                            onChange={(e) => handleUpdateItem(selectedCourse.id, item.id, { name: e.target.value })}
                                            className="bg-transparent text-white text-sm w-full focus:outline-none"
                                        />
                                    </div>
                                    <div className="col-span-2 flex items-center text-xs text-gray-500">
                                        Weight: 
                                        <input 
                                            type="number" 
                                            value={item.weight}
                                            onChange={(e) => handleUpdateItem(selectedCourse.id, item.id, { weight: parseFloat(e.target.value) })}
                                            className="bg-transparent text-white ml-1 w-8 text-center border-b border-gray-700 focus:border-yellow-500 focus:outline-none"
                                        /> %
                                    </div>
                                    <div className="col-span-4 flex items-center gap-2">
                                        <div className="flex-1 bg-gray-800 rounded px-2 py-1 flex items-center">
                                            <input 
                                                type="number" 
                                                placeholder="-"
                                                value={item.score ?? ''}
                                                onChange={(e) => handleUpdateItem(selectedCourse.id, item.id, { score: parseFloat(e.target.value) })}
                                                className="bg-transparent text-white w-full text-right focus:outline-none text-sm"
                                            />
                                            <span className="text-gray-500 mx-1">/</span>
                                            <input 
                                                type="number" 
                                                value={item.total ?? 100}
                                                onChange={(e) => handleUpdateItem(selectedCourse.id, item.id, { total: parseFloat(e.target.value) })}
                                                className="bg-transparent text-gray-400 w-full text-sm focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                    <div className="col-span-2 flex justify-end items-center gap-2">
                                        {item.score !== undefined && item.total ? (
                                            <span className={`text-sm font-bold ${
                                                (item.score / item.total) >= 0.8 ? 'text-green-400' : 'text-gray-300'
                                            }`}>
                                                {((item.score / item.total) * 100).toFixed(0)}%
                                            </span>
                                        ) : (
                                            <span className="text-xs text-gray-600">-</span>
                                        )}
                                        <button 
                                          onClick={() => handleDeleteItem(selectedCourse.id, item.id)}
                                          className="p-1.5 text-gray-600 hover:text-red-400 rounded opacity-0 group-hover:opacity-100 transition-all"
                                          title="Delete Item"
                                        >
                                          <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {selectedCourse.gradeItems.length === 0 && (
                                <div className="text-center text-gray-500 py-10">
                                    No graded items yet. Add one!
                                </div>
                            )}
                        </div>
                    </div>
                </>
            ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                    Select a course to view grades
                </div>
            )}
       </div>
    </div>
  );
};