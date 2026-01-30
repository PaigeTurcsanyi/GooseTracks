import React, { useState } from 'react';
import { AppData, DAYS, DayOfWeek, ScheduleEvent } from '../types';
import { X, Trash2, Save } from 'lucide-react';

interface ScheduleProps {
  data: AppData;
  onAddEvent: (event: ScheduleEvent) => void;
  onUpdateEvent: (event: ScheduleEvent) => void;
  onDeleteEvent: (id: string) => void;
}

export const Schedule: React.FC<ScheduleProps> = ({ data, onAddEvent, onUpdateEvent, onDeleteEvent }) => {
  const hours = Array.from({ length: 13 }, (_, i) => i + 8);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ScheduleEvent | null>(null);

  // Form State
  const [courseId, setCourseId] = useState('');
  const [type, setType] = useState<ScheduleEvent['type']>('Lecture');
  const [day, setDay] = useState<DayOfWeek>('Mon');
  const [startTime, setStartTime] = useState('08:30');
  const [endTime, setEndTime] = useState('09:20');
  const [location, setLocation] = useState('');
  const [title, setTitle] = useState(''); 

  const getEventStyle = (start: string, end: string) => {
    const [startH, startM] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);
    const startOffsetMinutes = (startH - 8) * 60 + startM;
    const endOffsetMinutes = (endH - 8) * 60 + endM;
    return {
        top: `${(startOffsetMinutes / 60) * 80}px`,
        height: `${((endOffsetMinutes - startOffsetMinutes) / 60) * 80}px`
    };
  };

  const getEventsForDay = (day: DayOfWeek) => {
      return data.schedule.filter(s => s.day === day);
  };

  const openModal = (event?: ScheduleEvent) => {
    if (event) {
        setEditingEvent(event);
        setCourseId(event.courseId || '');
        setType(event.type);
        setDay(event.day);
        setStartTime(event.startTime);
        setEndTime(event.endTime);
        setLocation(event.location || '');
        setTitle(event.title);
    } else {
        setEditingEvent(null);
        setCourseId('');
        setType('Lecture');
        setDay('Mon');
        setStartTime('08:30');
        setEndTime('09:20');
        setLocation('');
        setTitle('');
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
      setIsModalOpen(false);
      setEditingEvent(null);
  };

  const handleSave = () => {
      let finalTitle = title;
      if (courseId) {
          const course = data.courses.find(c => c.id === courseId);
          if (course) {
              finalTitle = `${course.code} ${type}`;
          }
      } else if (!title) {
          finalTitle = 'Untitled Event';
      }

      const eventData: ScheduleEvent = {
          id: editingEvent ? editingEvent.id : Date.now().toString(),
          title: finalTitle,
          day,
          startTime,
          endTime,
          location,
          type,
          courseId: courseId || undefined
      };

      if (editingEvent) {
          onUpdateEvent(eventData);
      } else {
          onAddEvent(eventData);
      }
      closeModal();
  };

  // Direct delete from grid
  const handleGridDelete = (e: React.MouseEvent, id: string) => {
      console.log("=== SCHEDULE handleGridDelete called ===");
      console.log("Event ID to delete:", id);
      e.preventDefault();
      e.stopPropagation(); // Stop opening the modal
      console.log("Calling onDeleteEvent...");
      onDeleteEvent(id);
      console.log("onDeleteEvent called");
  };

  // Delete from modal
  const handleModalDelete = (e: React.MouseEvent) => {
      console.log("=== SCHEDULE handleModalDelete called ===");
      e.preventDefault();
      e.stopPropagation();
      if (!editingEvent) {
          console.log("No editing event, returning");
          return;
      }

      const idToDelete = editingEvent.id;
      console.log("Deleting event ID:", idToDelete);
      closeModal();
      console.log("Calling onDeleteEvent...");
      onDeleteEvent(idToDelete);
      console.log("onDeleteEvent called");
  };

  return (
    <div className="h-full flex flex-col">
      <header className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-white">Weekly Schedule</h2>
        <button 
          onClick={() => openModal()}
          className="px-4 py-2 bg-yellow-500 text-black font-semibold rounded-lg hover:bg-yellow-400 transition"
        >
          Add Class
        </button>
      </header>

      <div className="flex-1 overflow-auto bg-[#1E1E1E] rounded-xl border border-gray-800 relative">
         <div className="min-w-[800px] p-4">
             {/* Header Row */}
             <div className="grid grid-cols-[60px_1fr_1fr_1fr_1fr_1fr] gap-4 mb-4 border-b border-gray-800 pb-2">
                 <div className="text-right pr-2 text-gray-500 text-sm font-medium">Time</div>
                 {DAYS.map(day => (
                     <div key={day} className="text-center text-gray-300 font-semibold">{day}</div>
                 ))}
             </div>

             {/* Schedule Body */}
             <div className="relative grid grid-cols-[60px_1fr_1fr_1fr_1fr_1fr] gap-4">
                 {/* Time Labels */}
                 <div className="col-start-1 row-span-full">
                     {hours.map(h => (
                         <div key={h} className="h-[80px] text-right pr-2 text-gray-500 text-xs -mt-2">
                             {h}:00
                         </div>
                     ))}
                 </div>
                 
                 {/* Columns */}
                 {DAYS.map((day) => (
                    <div key={`col-${day}`} className="relative h-[1040px] border-l border-gray-800/50">
                        {getEventsForDay(day).map(event => (
                            <div 
                                key={event.id}
                                className={`absolute inset-x-1 rounded-md p-2 text-xs border-l-4 overflow-hidden shadow-sm group
                                    ${event.type === 'Lecture' ? 'bg-blue-900/40 border-blue-500 text-blue-100' : 
                                      event.type === 'Lab' ? 'bg-purple-900/40 border-purple-500 text-purple-100' :
                                      event.type === 'Tutorial' ? 'bg-pink-900/40 border-pink-500 text-pink-100' :
                                      'bg-green-900/40 border-green-500 text-green-100'}
                                    hover:brightness-125 transition cursor-pointer z-10 hover:z-20
                                `}
                                style={getEventStyle(event.startTime, event.endTime)}
                                onClick={() => openModal(event)}
                            >
                                <div className="font-bold truncate pr-6">{event.title}</div>
                                <div className="opacity-80 truncate">{event.location}</div>
                                <div className="opacity-70 mt-1">{event.startTime} - {event.endTime}</div>

                                {/* Direct Delete Button - Only visible on hover */}
                                <button
                                    type="button"
                                    onClick={(e) => handleGridDelete(e, event.id)}
                                    className="absolute top-1 right-1 p-1 rounded-full bg-black/40 text-white opacity-0 group-hover:opacity-100 hover:bg-red-500 transition-all z-30 pointer-events-auto cursor-pointer"
                                    title="Delete Class"
                                >
                                    <Trash2 size={12} className="pointer-events-none" />
                                </button>
                            </div>
                        ))}
                        {hours.map(h => (
                           <div key={`line-${day}-${h}`} className="absolute w-full border-t border-gray-800/30 h-[80px]" style={{top: `${(h-8)*80}px`}}></div>
                        ))}
                    </div>
                 ))}
             </div>
         </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
              <div className="bg-[#1E1E1E] rounded-2xl w-full max-w-md border border-gray-700 shadow-2xl flex flex-col max-h-[90vh]">
                  {/* Header */}
                  <div className="flex justify-between items-center p-6 border-b border-gray-800">
                     <h3 className="text-xl font-bold text-white">{editingEvent ? 'Edit Class' : 'Add Class'}</h3>
                     <button onClick={closeModal} className="text-gray-400 hover:text-white transition"><X size={20} /></button>
                  </div>
                  
                  {/* Body */}
                  <div className="p-6 overflow-y-auto space-y-4">
                      <div>
                          <label className="block text-gray-400 text-sm mb-1">Select Course</label>
                          <select 
                             value={courseId}
                             onChange={e => setCourseId(e.target.value)}
                             className="w-full bg-[#121212] border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-yellow-500"
                          >
                             <option value="">No Associated Course</option>
                             {data.courses.map(c => (
                                 <option key={c.id} value={c.id}>{c.code}</option>
                             ))}
                          </select>
                      </div>

                      {!courseId && (
                         <div>
                            <label className="block text-gray-400 text-sm mb-1">Title</label>
                            <input 
                                type="text"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                className="w-full bg-[#121212] border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-yellow-500"
                                placeholder="e.g. Study Session"
                            />
                         </div>
                      )}

                      <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-gray-400 text-sm mb-1">Type</label>
                            <select 
                                value={type}
                                onChange={e => setType(e.target.value as any)}
                                className="w-full bg-[#121212] border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-yellow-500"
                            >
                                <option value="Lecture">Lecture</option>
                                <option value="Tutorial">Tutorial</option>
                                <option value="Lab">Lab</option>
                                <option value="Exam">Exam</option>
                                <option value="Study">Study</option>
                                <option value="Event">Event</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-gray-400 text-sm mb-1">Day</label>
                            <select 
                                value={day}
                                onChange={e => setDay(e.target.value as DayOfWeek)}
                                className="w-full bg-[#121212] border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-yellow-500"
                            >
                                {DAYS.concat(['Sat', 'Sun'] as DayOfWeek[]).map(d => (
                                    <option key={d} value={d}>{d}</option>
                                ))}
                            </select>
                          </div>
                      </div>

                      <div>
                          <label className="block text-gray-400 text-sm mb-1">Location</label>
                          <input 
                            type="text"
                            value={location}
                            onChange={e => setLocation(e.target.value)}
                            className="w-full bg-[#121212] border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-yellow-500"
                            placeholder="e.g. MC 2035"
                          />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-gray-400 text-sm mb-1">Start Time</label>
                            <input 
                                type="time" 
                                className="w-full bg-[#121212] border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-yellow-500"
                                value={startTime}
                                onChange={e => setStartTime(e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="block text-gray-400 text-sm mb-1">End Time</label>
                            <input 
                                type="time" 
                                className="w-full bg-[#121212] border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-yellow-500"
                                value={endTime}
                                onChange={e => setEndTime(e.target.value)}
                            />
                          </div>
                      </div>
                  </div>

                  {/* Footer */}
                  <div className="p-6 border-t border-gray-800 bg-[#1E1E1E] rounded-b-2xl">
                      <div className="flex justify-between items-center w-full">
                          <div>
                            {editingEvent && (
                                <button 
                                    type="button"
                                    onClick={handleModalDelete}
                                    className="px-4 py-2 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white rounded-lg flex items-center gap-2 transition-all border border-red-500/20 z-50 relative cursor-pointer"
                                >
                                    <Trash2 size={18} className="pointer-events-none" /> Delete Class
                                </button>
                            )}
                          </div>
                          
                          <div className="flex gap-3">
                            <button 
                                onClick={closeModal}
                                className="px-4 py-2 text-gray-400 hover:text-white transition"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleSave}
                                className="px-6 py-2 bg-yellow-500 text-black font-bold rounded-lg hover:bg-yellow-400 flex items-center gap-2 transition transform active:scale-95"
                            >
                                <Save size={18} /> {editingEvent ? 'Save Changes' : 'Add Class'}
                            </button>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};