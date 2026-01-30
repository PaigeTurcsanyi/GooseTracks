import React, { useMemo } from 'react';
import { AppData, DAYS } from '../types';
import { CalendarDays, Clock, TrendingUp, AlertCircle } from 'lucide-react';

interface DashboardProps {
  data: AppData;
}

export const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  const currentDayIndex = new Date().getDay(); // 0 = Sun, 1 = Mon
  const currentDayName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][currentDayIndex];
  
  // Calculate next event
  const upcomingEvent = useMemo(() => {
    // Simple logic: find first event today that hasn't passed, or first event tomorrow
    // For demo purposes, just showing the first event of the current day or next available day
    const todayEvents = data.schedule
      .filter(s => s.day === currentDayName)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
    
    if (todayEvents.length > 0) return todayEvents[0];
    return data.schedule[0]; // Fallback to first ever event
  }, [data.schedule, currentDayName]);

  const courseCount = data.courses.length;
  
  const averageGrade = useMemo(() => {
    let totalWeightedScore = 0;
    let totalWeight = 0;
    
    data.courses.forEach(c => {
        c.gradeItems.forEach(g => {
            if (g.score !== undefined && g.total !== undefined) {
                const percentage = (g.score / g.total) * 100;
                totalWeightedScore += percentage * g.weight;
                totalWeight += g.weight;
            }
        });
    });

    if (totalWeight === 0) return 0;
    return (totalWeightedScore / totalWeight).toFixed(1);
  }, [data.courses]);

  const assignmentsDueCount = useMemo(() => {
    const now = new Date();
    const twoWeeksLater = new Date();
    twoWeeksLater.setDate(now.getDate() + 14);

    // Reset times to compare dates properly
    now.setHours(0,0,0,0);
    twoWeeksLater.setHours(23,59,59,999);

    return data.assignments.filter(a => {
        if (a.completed) return false;
        const dueDate = new Date(a.dueDate);
        return dueDate >= now && dueDate <= twoWeeksLater;
    }).length;
  }, [data.assignments]);

  return (
    <div className="space-y-6">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">Welcome Back.</h2>
        <p className="text-gray-400">Avoid the geese, get the grades.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#1E1E1E] p-6 rounded-2xl border border-gray-800 flex items-center gap-4">
           <div className="p-3 bg-blue-500/10 rounded-lg text-blue-400">
             <CalendarDays size={24} />
           </div>
           <div>
             <p className="text-gray-400 text-sm">Active Courses</p>
             <p className="text-2xl font-bold text-white">{courseCount}</p>
           </div>
        </div>

        <div className="bg-[#1E1E1E] p-6 rounded-2xl border border-gray-800 flex items-center gap-4">
           <div className="p-3 bg-green-500/10 rounded-lg text-green-400">
             <TrendingUp size={24} />
           </div>
           <div>
             <p className="text-gray-400 text-sm">Overall Average</p>
             <p className="text-2xl font-bold text-white">{averageGrade}%</p>
           </div>
        </div>

        <div className="bg-[#1E1E1E] p-6 rounded-2xl border border-gray-800 flex items-center gap-4">
           <div className="p-3 bg-yellow-500/10 rounded-lg text-yellow-400">
             <AlertCircle size={24} />
           </div>
           <div>
             <p className="text-gray-400 text-sm">Assignments Due (14d)</p>
             <p className="text-2xl font-bold text-white">{assignmentsDueCount}</p>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        {/* Next Up Card */}
        <div className="bg-[#1E1E1E] p-6 rounded-2xl border border-gray-800">
           <div className="flex justify-between items-center mb-6">
             <h3 className="text-xl font-semibold text-white">Up Next</h3>
             <span className="text-xs font-medium px-2 py-1 rounded bg-white/5 text-gray-400">{currentDayName}</span>
           </div>
           
           {upcomingEvent ? (
             <div className="p-4 rounded-xl bg-[#121212] border border-gray-800">
               <div className="flex justify-between items-start mb-2">
                 <h4 className="font-bold text-lg text-white">{upcomingEvent.title}</h4>
                 <span className={`px-2 py-0.5 text-xs rounded-full font-medium 
                    ${upcomingEvent.type === 'Lecture' ? 'bg-blue-500/20 text-blue-300' : 
                      upcomingEvent.type === 'Exam' ? 'bg-red-500/20 text-red-300' : 
                      'bg-purple-500/20 text-purple-300'}`}>
                   {upcomingEvent.type}
                 </span>
               </div>
               <div className="flex items-center text-gray-400 text-sm gap-4">
                 <span className="flex items-center gap-1"><Clock size={14} /> {upcomingEvent.startTime} - {upcomingEvent.endTime}</span>
                 <span>{upcomingEvent.location}</span>
               </div>
             </div>
           ) : (
             <div className="text-center py-8 text-gray-500">
               <p>No upcoming events today. Go sleep.</p>
             </div>
           )}
        </div>

        {/* Quick Tips / Quote */}
        <div className="bg-gradient-to-br from-yellow-900/20 to-[#1E1E1E] p-6 rounded-2xl border border-yellow-900/30 flex flex-col justify-center relative overflow-hidden">
           <div className="absolute top-0 right-0 p-4 opacity-10">
              {/* Giant background icon */}
              <svg width="100" height="100" viewBox="0 0 24 24" fill="currentColor" className="text-yellow-500">
                  <path d="M12 2C8 2 8 8 8 8s-3 2-3 5c0 2 2 4 4 4" />
                  <path d="M12 2c4 0 4 6 4 6s3 2 3 5c0 2-2 4-4 4" />
              </svg>
           </div>
           <h3 className="text-xl font-semibold text-white mb-2 relative z-10">Goose Wisdom</h3>
           <p className="text-gray-300 italic relative z-10">
             "If you walk confidently, the geese might not bite. If you study confidently, the exams might not bite either."
           </p>
        </div>
      </div>
    </div>
  );
};
