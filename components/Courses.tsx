import React, { useState } from 'react';
import { AppData, Course } from '../types';
import { Plus, Trash2, Edit2, Book, X } from 'lucide-react';

interface CoursesProps {
  data: AppData;
  onAddCourse: (c: Course) => void;
  onUpdateCourse: (c: Course) => void;
  onDeleteCourse: (id: string) => void;
}

export const Courses: React.FC<CoursesProps> = ({ data, onAddCourse, onUpdateCourse, onDeleteCourse }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  
  // Form State
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState('#3B82F6');

  const openModal = (course?: Course) => {
    if (course) {
        setEditingCourse(course);
        setNewCode(course.code);
        setNewName(course.name);
        setNewColor(course.color);
    } else {
        setEditingCourse(null);
        setNewCode('');
        setNewName('');
        setNewColor('#3B82F6');
    }
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCourse) {
        onUpdateCourse({
            ...editingCourse,
            code: newCode,
            name: newName,
            color: newColor
        });
    } else {
        onAddCourse({
            id: Date.now().toString(),
            code: newCode,
            name: newName,
            color: newColor,
            credits: 0.5,
            gradeItems: []
        });
    }
    setIsModalOpen(false);
    setNewCode('');
    setNewName('');
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
      console.log("handleDelete called with id:", id);
      e.preventDefault();
      e.stopPropagation();
      console.log("After stopPropagation");
      // Deleted confirmation dialog to match Assignments behavior
      onDeleteCourse(id);
      console.log("onDeleteCourse called");
  }

  const handleEdit = (e: React.MouseEvent, course: Course) => {
      e.preventDefault();
      e.stopPropagation();
      openModal(course);
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
           <h2 className="text-3xl font-bold text-white">My Courses</h2>
           <p className="text-gray-400">Manage your term load.</p>
        </div>
        <button 
            type="button"
            onClick={() => openModal()}
            className="flex items-center gap-2 px-4 py-2 bg-yellow-500 text-black font-semibold rounded-lg hover:bg-yellow-400 transition"
        >
          <Plus size={18} /> Add Course
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.courses.map(course => (
          <div 
            key={course.id} 
            onClick={() => openModal(course)}
            className="group bg-[#1E1E1E] rounded-2xl border border-gray-800 p-6 hover:border-gray-600 transition-all cursor-pointer"
          >
            <div className="flex justify-between items-start mb-4">
               <div 
                 className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg"
                 style={{ backgroundColor: course.color }}
               >
                  {course.code.split(' ')[0]}
               </div>
               <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button 
                    type="button"
                    onClick={(e) => handleEdit(e, course)}
                    className="p-1.5 text-gray-400 hover:text-white rounded bg-white/5 pointer-events-auto cursor-pointer"
                  >
                    <Edit2 size={14} className="pointer-events-none" />
                  </button>
                  <button 
                    type="button"
                    onClick={(e) => handleDelete(e, course.id)}
                    className="p-1.5 text-gray-400 hover:text-red-400 rounded bg-white/5 pointer-events-auto cursor-pointer"
                  >
                    <Trash2 size={14} className="pointer-events-none" />
                  </button>
               </div>
            </div>
            
            <h3 className="text-xl font-bold text-white mb-1">{course.code}</h3>
            <p className="text-gray-400 text-sm mb-4 h-10 line-clamp-2">{course.name}</p>
            
            <div className="flex items-center gap-2 text-xs text-gray-500 bg-[#121212] p-2 rounded-lg">
               <Book size={12} />
               <span>{course.gradeItems.length} Graded Items</span>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Course Modal */}
      {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
              <div className="bg-[#1E1E1E] p-6 rounded-2xl w-full max-w-md border border-gray-700 shadow-2xl">
                  <div className="flex justify-between items-center mb-4">
                     <h3 className="text-xl font-bold text-white">{editingCourse ? 'Edit Course' : 'Add New Course'}</h3>
                     <button type="button" onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
                  </div>
                  <form onSubmit={handleSubmit} className="space-y-4">
                      <div>
                          <label className="block text-gray-400 text-sm mb-1">Course Code (e.g. CS 135)</label>
                          <input 
                            required
                            type="text" 
                            className="w-full bg-[#121212] border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-yellow-500"
                            value={newCode}
                            onChange={e => setNewCode(e.target.value)}
                          />
                      </div>
                      <div>
                          <label className="block text-gray-400 text-sm mb-1">Course Name</label>
                          <input 
                            required
                            type="text" 
                            className="w-full bg-[#121212] border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-yellow-500"
                            value={newName}
                            onChange={e => setNewName(e.target.value)}
                          />
                      </div>
                      <div>
                          <label className="block text-gray-400 text-sm mb-1">Color Tag</label>
                          <div className="flex gap-2">
                             {['#3B82F6', '#EF4444', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'].map(color => (
                                 <button 
                                    key={color}
                                    type="button"
                                    onClick={() => setNewColor(color)}
                                    className={`w-8 h-8 rounded-full border-2 ${newColor === color ? 'border-white' : 'border-transparent'}`}
                                    style={{ backgroundColor: color }}
                                 />
                             ))}
                          </div>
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
                              {editingCourse ? 'Save Changes' : 'Add Course'}
                          </button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};