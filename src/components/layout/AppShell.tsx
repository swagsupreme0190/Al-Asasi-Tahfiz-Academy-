import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  Bell, 
  BookOpen, 
  GraduationCap, 
  Calendar, 
  MessageSquare, 
  CreditCard, 
  Users, 
  Moon,
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { auth } from '../../lib/firebase';
import { cn } from '../../lib/utils';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { profile, isAdmin, isTeacher } = useAuth();
  const navigate = useNavigate();
  const [isSidebarOpen, setSidebarOpen] = React.useState(false);

  const menuItems = [
    { title: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
    { title: 'Notice Board', icon: Bell, path: '/notices' },
    { title: 'Academic', icon: BookOpen, path: '/academic' },
    { title: 'Results', icon: GraduationCap, path: '/results' },
    { title: 'Attendance', icon: Calendar, path: '/attendance' },
    { title: 'Messages', icon: MessageSquare, path: '/messages' },
    { title: 'Islamic Center', icon: Moon, path: '/islamic' },
  ];

  if (profile?.role === 'student' || isAdmin) {
    menuItems.push({ title: 'Fees', icon: CreditCard, path: '/fees' });
  }

  if (isAdmin) {
    menuItems.push({ title: 'Admin Panel', icon: Users, path: '/admin/users' });
  }

  const handleLogout = async () => {
    await auth.signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-primary text-white h-screen sticky top-0 overflow-y-auto">
        <div className="p-8">
          <div className="w-12 h-12 bg-white/10 rounded-xl mb-4 flex items-center justify-center border border-white/20">
            <Moon className="w-6 h-6 text-emerald-300" />
          </div>
          <h1 className="text-xl font-bold font-serif leading-tight">Al-Asasi<br/>Tafiz Academy</h1>
          <p className="text-emerald-300/60 text-[10px] uppercase tracking-widest mt-2 font-bold">Educational Portal</p>
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/5 text-sm font-medium transition-colors"
            >
              <item.icon className="w-4 h-4 opacity-70" />
              <span>{item.title}</span>
            </Link>
          ))}
        </nav>

        <div className="p-6 border-t border-white/10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-xs font-bold border border-white/10">
              {profile?.name?.charAt(0) || 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-[11px] font-bold truncate leading-none uppercase tracking-tighter text-white">{profile?.name}</p>
              <p className="text-[10px] text-emerald-200 uppercase tracking-widest mt-1 font-bold">{profile?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest text-emerald-300/70 hover:text-white transition-colors"
          >
            <LogOut className="w-3 h-3" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header & Sidebar */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <header className="h-20 bg-white border-b border-slate-200 px-6 md:px-8 flex items-center justify-between sticky top-0 z-20 shrink-0">
          <div className="flex items-center gap-4">
            <button className="md:hidden" onClick={() => setSidebarOpen(!isSidebarOpen)}>
              {isSidebarOpen ? <X /> : <Menu />}
            </button>
            <h2 className="text-lg font-bold text-slate-800 font-serif">Al-Asasi Library</h2>
            <span className="hidden sm:inline-block px-3 py-0.5 bg-emerald-50 text-emerald-700 text-[9px] font-bold rounded-full uppercase tracking-widest border border-emerald-100">
              Session 2026
            </span>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="text-right hidden sm:block">
               <p className="text-[11px] font-bold text-slate-900 leading-none truncate w-32">{profile?.name}</p>
               <p className="text-[9px] text-slate-500 mt-1 uppercase tracking-widest font-bold">{profile?.email}</p>
             </div>
             <div className="w-10 h-10 rounded-xl bg-slate-200 border border-slate-300 flex items-center justify-center text-xs font-bold text-slate-600">
               {profile?.name?.substring(0, 2).toUpperCase()}
             </div>
          </div>
        </header>

        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: 1, x: 0 }}
            className="fixed inset-0 z-50 bg-primary text-white md:hidden"
          >
            <div className="p-6 flex justify-between items-center bg-primary-dark">
                <h1 className="font-serif font-bold text-xl">Al-Asasi</h1>
                <button onClick={() => setSidebarOpen(false)}><X /></button>
            </div>
            <nav className="p-4 space-y-2">
               {menuItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center gap-4 px-6 py-4 text-sm font-bold border-b border-white/5"
                >
                  <item.icon className="w-5 h-5 opacity-70" />
                  <span>{item.title}</span>
                </Link>
              ))}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-4 px-6 py-4 text-sm font-bold text-emerald-300"
              >
                <LogOut className="w-5 h-5" />
                <span>Logout</span>
              </button>
            </nav>
          </motion.div>
        )}

        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-slate-100">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
