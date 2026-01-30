import React, { useState } from 'react';
import { AppData, Assignment, Course } from '../types';
import { Plus, Trash2, Calendar, CheckSquare, Square, X } from 'lucide-react';

interface AssignmentsProps {
  data: AppData;
  onAddAssignment: (a: Assignment) => void;
  onUpdateAssignment: (a: Assignment) => void;
  onDeleteAssignment: (id: string) => void;
}

export const Assignments: React.FC<AssignmentsProps> = ({ 
  data, 
  onAddAssignment, 
  onUpdateAssignment, 
  onDeleteAssignment 
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [title, setTitle] = useState('');
  const [courseId, setCourseId] = useState('');
  const [dueDate, setDueDate] = useState('');

  const sortedAssignments = [...data.assignments].sort((a, b) => {
    // Sort by completion (incomplete first), then by date
    if (a.completed === b.completed) {
      return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    }
    return a.completed ? 1 : -1;
  });

  const getCourse = (id?: string) => data.courses.find(c => c.id === id);

  const getRelativeDate = (dateStr: string) => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const due = new Date(dateStr);
    due.setHours(0,0,0,0);
    
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    
    if (diffDays < 0) return { text: `${Math.abs(diffDays)}d overdue`, color: 'text-red-400' };
    if (diffDays === 0) return { text: 'Due Today', color: 'text-yellow-400' };
    if (diffDays === 1) return { text: 'Due Tomorrow', color: 'text-yellow-400' };
    return { text: `Due in ${diffDays} days`, color: 'text-gray-400' };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddAssignment({
      id: Date.now().toString(),
      title,
      courseId: courseId || undefined,
      dueDate,
      completed: false
    });
    setIsModalOpen(false);
    setTitle('');
    setCourseId('');
    setDueDate('');
  };

  const toggleComplete = (assignment: Assignment) => {
    onUpdateAssignment({ ...assignment, completed: !assignment.completed });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
         <div>
            <h2 className="text-3xl font-bold text-white">Assignments</h2>
            <p className="text-gray-400">Keep track of your deadlines.</p>
         </div>
         <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-yellow-500 text-black font-semibold rounded-lg hover:bg-yellow-400 transition"
         >
            <Plus size={18} /> Add Assignment
         </button>
      </div>

      <div className="space-y-3">
        {sortedAssignments.length > 0 ? sortedAssignments.map(assignment => {
           const course = getCourse(assignment.courseId);
           const dateInfo = getRelativeDate(assignment.dueDate);
           
           return (
             <div 
               key={assignment.id} 
               className={`flex items-center p-4 rounded-xl border transition-all group ${
                 assignment.completed 
                   ? 'bg-[#1E1E1E]/50 border-gray-800 opacity-60' 
                   : 'bg-[#1E1E1E] border-gray-800 hover:border-gray-600'
               }`}
             >
                <button 
                  onClick={() => toggleComplete(assignment)}
                  className={`mr-4 p-1 rounded transition-colors ${
                    assignment.completed ? 'text-green-400' : 'text-gray-500 hover:text-white'
                  }`}
                >
                  {assignment.completed ? <CheckSquare size={24} /> : <Square size={24} />}
                </button>

                <div className="flex-1">
                   <div className="flex items-center gap-2 mb-1">
                      <h3 className={`font-semibold text-lg ${assignment.completed ? 'line-through text-gray-500' : 'text-white'}`}>
                        {assignment.title}
                      </h3>
                      {course && (
                        <span 
                          className="text-[10px] px-2 py-0.5 rounded-full font-bold text-[#121212]"
                          style={{ backgroundColor: course.color }}
                        >
                          {course.code.split(' ')[0]}
                        </span>
                      )}
                   </div>
                   <div className="flex items-center gap-4 text-sm">
                      <span className={`flex items-center gap-1 ${assignment.completed ? 'text-gray-500' : dateInfo.color}`}>
                        <Calendar size={14} />
                        {dateInfo.text} ({assignment.dueDate})
                      </span>
                   </div>
                </div>

                <button 
                  onClick={() => onDeleteAssignment(assignment.id)}
                  className="p-2 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 size={18} />
                </button>
             </div>
           );
        }) : (
           <div className="text-center py-20 bg-[#1E1E1E] rounded-2xl border border-gray-800 border-dashed">
              <CheckSquare className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-300">No assignments</h3>
              <p className="text-gray-500">You are free... for now.</p>
           </div>
        )}
      </div>

      {/* Add Assignment Modal */}
      {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
              <div className="bg-[#1E1E1E] p-6 rounded-2xl w-full max-w-md border border-gray-700 shadow-2xl">
                  <div className="flex justify-between items-center mb-4">
                     <h3 className="text-xl font-bold text-white">Add Assignment</h3>
                     <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
                  </div>
                  <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                          <label className="block text-gray-400 text-sm mb-1">Title</label>
                          <input 
                            required
                            type="text" 
                            className="w-full bg-[#121212] border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-yellow-500"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            placeholder="e.g. Read Chapter 4"
                          />
                      </div>
                      <div>
                          <label className="block text-gray-400 text-sm mb-1">Course (Optional)</label>
                          <select 
                             value={courseId}
                             onChange={e => setCourseId(e.target.value)}
                             className="w-full bg-[#121212] border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-yellow-500"
                          >
                             <option value="">No Course</option>
                             {data.courses.map(c => (
                                 <option key={c.id} value={c.id}>{c.code}</option>
                             ))}
                          </select>
                      </div>
                      <div>
                          <label className="block text-gray-400 text-sm mb-1">Due Date</label>
                          <input 
                            required
                            type="date" 
                            className="w-full bg-[#121212] border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-yellow-500"
                            value={dueDate}
                            onChange={e => setDueDate(e.target.value)}
                          />
                      </div>
                      <div className="flex justify-end gap-3 mt-6">
                          <button 
                            type="button" 
                            onClick={() => setIsModalOpen(false)}
                            className="px-4 py-2 text-gray-400 hover:text-white"
                          >
                              Cancel
                          </button>
                          <button 
                            type="submit" 
                            className="px-6 py-2 bg-yellow-500 text-black font-bold rounded-lg hover:bg-yellow-400"
                          >
                              Add Assignment
                          </button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};
