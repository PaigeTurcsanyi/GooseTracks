import React, { useState } from 'react';
import { AppData, ScheduleEvent, DAYS, DayOfWeek } from '../types';
import { Calendar, MapPin, Clock, Plus, Edit2, Trash2, X } from 'lucide-react';

interface EventsProps {
  data: AppData;
  onAddEvent: (event: ScheduleEvent) => void;
  onUpdateEvent: (event: ScheduleEvent) => void;
  onDeleteEvent: (id: string) => void;
}

export const Events: React.FC<EventsProps> = ({ data, onAddEvent, onUpdateEvent, onDeleteEvent }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ScheduleEvent | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [day, setDay] = useState<DayOfWeek>('Fri');
  const [startTime, setStartTime] = useState('18:00');
  const [endTime, setEndTime] = useState('20:00');
  const [location, setLocation] = useState('');

  const extraEvents = data.schedule.filter(s => !s.courseId);

  const openModal = (event?: ScheduleEvent) => {
    if (event) {
        setEditingEvent(event);
        setTitle(event.title);
        setDay(event.day);
        setStartTime(event.startTime);
        setEndTime(event.endTime);
        setLocation(event.location || '');
    } else {
        setEditingEvent(null);
        setTitle('');
        setDay('Fri');
        setStartTime('18:00');
        setEndTime('20:00');
        setLocation('');
    }
    setIsModalOpen(true);
  };

  const handleEditClick = (e: React.MouseEvent, event: ScheduleEvent) => {
      e.preventDefault();
      e.stopPropagation();
      openModal(event);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const eventData: ScheduleEvent = {
        id: editingEvent ? editingEvent.id : Date.now().toString(),
        title,
        day,
        startTime,
        endTime,
        location,
        type: 'Event',
        courseId: undefined
    };

    if (editingEvent) {
        onUpdateEvent(eventData);
    } else {
        onAddEvent(eventData);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
      console.log("=== EVENTS handleDelete called ===");
      console.log("Event ID to delete:", id);
      e.preventDefault();
      e.stopPropagation();
      if(window.confirm('Are you sure you want to delete this event?')) {
          console.log("User confirmed deletion, calling onDeleteEvent...");
          onDeleteEvent(id);
          console.log("onDeleteEvent called");
      } else {
          console.log("User cancelled deletion");
      }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
         <div>
            <h2 className="text-3xl font-bold text-white">Social & Extra</h2>
            <p className="text-gray-400">Life outside the lecture hall.</p>
         </div>
         <button 
            type="button"
            onClick={() => openModal()}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 text-white border border-gray-700 hover:bg-white/10 rounded-lg transition"
         >
            <Plus size={18} /> Add Event
         </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
         {extraEvents.length > 0 ? extraEvents.map(event => (
             <div key={event.id} className="bg-[#1E1E1E] rounded-xl border border-gray-800 overflow-hidden group hover:border-yellow-500/50 transition-all relative">
                <div className="absolute top-2 right-2 flex gap-1 transition-opacity z-30 bg-black/20 p-1 rounded">
                    <button 
                        type="button"
                        onClick={(e) => handleEditClick(e, event)} 
                        className="p-2 bg-black/60 text-white rounded hover:bg-black/80 hover:text-yellow-400 transition cursor-pointer pointer-events-auto"
                        title="Edit Event"
                    >
                        <Edit2 size={16} className="pointer-events-none" />
                    </button>
                    <button 
                        type="button"
                        onClick={(e) => {
                            console.log("DELETE BUTTON CLICKED!");
                            handleDelete(e, event.id);
                        }} 
                        className="p-2 bg-black/60 text-red-400 rounded hover:bg-red-500 hover:text-white transition cursor-pointer pointer-events-auto"
                        title="Delete Event"
                    >
                        <Trash2 size={16} className="pointer-events-none" />
                    </button>
                </div>
                <div className="h-2 bg-gradient-to-r from-purple-500 to-pink-500"></div>
                <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                        <div className="bg-white/5 rounded-lg p-2 text-center min-w-[3.5rem]">
                            <span className="block text-xs text-gray-400 uppercase font-bold">{event.day}</span>
                        </div>
                    </div>
                    
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-yellow-400 transition-colors">{event.title}</h3>
                    
                    <div className="space-y-2 text-sm text-gray-400">
                        <div className="flex items-center gap-2">
                            <Clock size={16} className="text-gray-500" />
                            <span>{event.startTime} - {event.endTime}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <MapPin size={16} className="text-gray-500" />
                            <span>{event.location || 'TBD'}</span>
                        </div>
                    </div>
                </div>
             </div>
         )) : (
             <div className="col-span-full text-center py-20 bg-[#1E1E1E] rounded-2xl border border-gray-800 border-dashed">
                 <Calendar className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                 <h3 className="text-xl font-semibold text-gray-300">No events found</h3>
                 <p className="text-gray-500">You need a hobby. Go touch grass (beware of geese).</p>
             </div>
         )}
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
              <div className="bg-[#1E1E1E] p-6 rounded-2xl w-full max-w-md border border-gray-700 shadow-2xl">
                  <div className="flex justify-between items-center mb-4">
                     <h3 className="text-xl font-bold text-white">{editingEvent ? 'Edit Event' : 'Add New Event'}</h3>
                     <button type="button" onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white"><X size={20} /></button>
                  </div>
                  <form onSubmit={handleSave} className="space-y-4">
                      <div>
                          <label className="block text-gray-400 text-sm mb-1">Event Title</label>
                          <input 
                            required
                            type="text" 
                            className="w-full bg-[#121212] border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-yellow-500"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                          />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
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
                          <div>
                             <label className="block text-gray-400 text-sm mb-1">Location</label>
                             <input 
                                type="text" 
                                className="w-full bg-[#121212] border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-yellow-500"
                                value={location}
                                onChange={e => setLocation(e.target.value)}
                             />
                          </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-gray-400 text-sm mb-1">Start Time</label>
                            <input 
                                required
                                type="time" 
                                className="w-full bg-[#121212] border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-yellow-500"
                                value={startTime}
                                onChange={e => setStartTime(e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="block text-gray-400 text-sm mb-1">End Time</label>
                            <input 
                                required
                                type="time" 
                                className="w-full bg-[#121212] border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-yellow-500"
                                value={endTime}
                                onChange={e => setEndTime(e.target.value)}
                            />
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
                              {editingEvent ? 'Save Changes' : 'Add Event'}
                          </button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};