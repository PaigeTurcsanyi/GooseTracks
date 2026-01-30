import React, { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, Calendar, BookOpen, GraduationCap, PartyPopper, Menu, X, Bot, CheckSquare } from 'lucide-react';
import { AppData } from '../types';
import { AiAssistant } from './AiAssistant';

interface LayoutProps {
  data: AppData;
}

const GooseIcon = ({ className }: { className?: string }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <path d="M12 2C8 2 8 8 8 8s-3 2-3 5c0 2 2 4 4 4" />
    <path d="M12 2c4 0 4 6 4 6s3 2 3 5c0 2-2 4-4 4" />
    <path d="M9 17v4" />
    <path d="M15 17v4" />
    <path d="M8 12h8" />
    <circle cx="10.5" cy="5.5" r="0.5" fill="currentColor" />
    <circle cx="13.5" cy="5.5" r="0.5" fill="currentColor" />
    <path d="M12 8l.5 2h-1z" />
  </svg>
);

export const Layout: React.FC<LayoutProps> = ({ data }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/schedule', label: 'Schedule', icon: Calendar },
    { path: '/assignments', label: 'Assignments', icon: CheckSquare },
    { path: '/courses', label: 'Courses', icon: BookOpen },
    { path: '/grades', label: 'Grades', icon: GraduationCap },
    { path: '/events', label: 'Events', icon: PartyPopper },
  ];

  return (
    <div className="min-h-screen bg-[#121212] text-gray-100 flex flex-col md:flex-row font-sans overflow-hidden">
      
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-[#1E1E1E] border-b border-gray-800">
        <div className="flex items-center gap-2">
           <GooseIcon className="w-8 h-8 text-yellow-400" />
           <span className="text-xl font-bold tracking-tight text-white">GooseTracks</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-gray-300">
          {isMobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-[#1E1E1E] border-r border-gray-800 transform transition-transform duration-200 ease-in-out
        md:relative md:translate-x-0
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-full flex flex-col p-4">
          <div className="hidden md:flex items-center gap-3 mb-10 px-2 mt-2">
            <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center text-[#121212]">
               <GooseIcon className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold text-white tracking-wide">GooseTracks</h1>
          </div>

          <nav className="space-y-2 flex-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive 
                      ? 'bg-yellow-400/10 text-yellow-400 font-medium' 
                      : 'text-gray-400 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <item.icon size={20} />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <div className="mt-auto">
             <button
                onClick={() => setIsAiOpen(true)}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-yellow-600 to-yellow-500 text-[#121212] font-bold shadow-lg shadow-yellow-500/20 hover:shadow-yellow-500/40 transition-all"
             >
                <GooseIcon className="w-5 h-5" />
                Ask The Honk
             </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto h-screen bg-[#121212] relative">
        <div className="max-w-7xl mx-auto p-4 md:p-8 pb-24 md:pb-8">
           <Outlet />
        </div>
      </main>

      {/* AI Assistant Modal/Overlay */}
      {isAiOpen && (
        <AiAssistant 
          onClose={() => setIsAiOpen(false)} 
          data={data}
        />
      )}
    </div>
  );
};
