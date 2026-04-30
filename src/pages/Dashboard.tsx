import { useState, useEffect } from 'react';
import { useAuth, handleFirestoreError, OperationType } from '../contexts/AuthContext';
import { motion } from 'motion/react';
import { 
  Users, 
  Bell, 
  BookOpen, 
  GraduationCap, 
  Calendar, 
  TrendingUp,
  Clock,
  ExternalLink
} from 'lucide-react';
import { collection, query, limit, orderBy, onSnapshot, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Notice, Result } from '../types';
import { formatDate } from '../lib/utils';

export default function Dashboard() {
  const { profile, isAdmin, isTeacher, isStudent, isApproved } = useAuth();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [recentResults, setRecentResults] = useState<Result[]>([]);
  const [stats, setStats] = useState({ users: 0, pendingUsers: 0, totalNotices: 0 });

  useEffect(() => {
    if (!isApproved) return;

    // Fetch recent notices
    const noticesPath = 'notices';
    const noticesQuery = query(collection(db, noticesPath), orderBy('createdAt', 'desc'), limit(3));
    const unsubscribeNotices = onSnapshot(noticesQuery, (snap) => {
      setNotices(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notice)));
    }, (err) => handleFirestoreError(err, OperationType.GET, noticesPath));

    let usersUnsub: (() => void) | undefined;
    let resultsUnsub: (() => void) | undefined;

    // Fetch stats if admin
    if (isAdmin) {
      const usersPath = 'users';
      usersUnsub = onSnapshot(collection(db, usersPath), (snap) => {
        setStats({
          users: snap.size,
          pendingUsers: snap.docs.filter(d => d.data().status === 'pending').length,
          totalNotices: 0 // Will be handled better if needed
        });
      }, (err) => handleFirestoreError(err, OperationType.GET, usersPath));
    }

    // Fetch student's recent results
    if (isStudent && profile?.uid) {
      const resultsPath = 'results';
      const resQuery = query(
        collection(db, resultsPath), 
        where('studentId', '==', profile.uid),
        orderBy('createdAt', 'desc'),
        limit(3)
      );
      resultsUnsub = onSnapshot(resQuery, (snap) => {
        setRecentResults(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Result)));
      }, (err) => handleFirestoreError(err, OperationType.GET, resultsPath));
    }

    return () => {
      unsubscribeNotices();
      if (usersUnsub) usersUnsub();
      if (resultsUnsub) resultsUnsub();
    };
  }, [isAdmin, isStudent, isApproved, profile?.uid]);

  const WelcomeCard = () => (
    <div className="bg-primary text-white p-10 rounded-[40px] shadow-2xl relative overflow-hidden mb-10 border border-emerald-900/30">
      <div className="absolute inset-0 islamic-pattern opacity-30"></div>
      <div className="relative z-10">
        <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-emerald-200 mb-4 block">Portal Access Authenticated</span>
        <h2 className="text-4xl font-bold font-serif mb-3 leading-tight tracking-tight">Assalamualaikum, <span className="text-emerald-300">{profile?.name}</span>!</h2>
        <p className="text-white max-w-lg text-sm font-bold leading-relaxed opacity-100 mt-2">
          Manage your academic routine and institutional updates effortlessly.
        </p>
      </div>
      <Moon className="absolute right-[-20px] bottom-[-20px] w-48 h-48 text-white opacity-10 rotate-12" />
    </div>
  );

  const StatCard = ({ title, value, icon: Icon, color }: any) => (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200 flex flex-col justify-between h-36 group hover:border-primary/40 transition-all">
      <div className="flex justify-between items-start">
        <p className="text-[11px] uppercase tracking-widest text-slate-700 font-bold">{title}</p>
        <div className={`p-2.5 rounded-xl ${color} bg-opacity-20`}>
          <Icon className={`w-5 h-5 ${color.replace('bg-', 'text-')}`} />
        </div>
      </div>
      <div>
        <p className="text-4xl font-bold text-slate-900 font-serif">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto pb-12">
      <WelcomeCard />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard title="Total Students" value={stats.users} icon={Users} color="bg-emerald-600" />
          <StatCard title="Active Teachers" value="42" icon={BookOpen} color="bg-blue-600" />
          <StatCard title="Attendance Rate" value="96.2%" icon={Calendar} color="bg-emerald-600" />
          <div className="bg-primary p-6 rounded-2xl shadow-xl text-white flex flex-col justify-between h-32 border border-emerald-900/50">
              <p className="text-[10px] uppercase tracking-wider text-emerald-200 font-bold mb-1">Pending Approvals</p>
              <p className="text-3xl font-bold">{stats.pendingUsers}</p>
              <p className="text-[10px] text-emerald-200 mt-2 font-bold uppercase tracking-tight">Needs Review</p>
          </div>
        </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Notices Section */}
        <div className="lg:col-span-1 bg-white rounded-2xl card-shadow border border-slate-100 flex flex-col overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <span className="text-primary text-lg">📢</span> Notice Board
            </h3>
            <button className="text-[10px] text-primary font-bold hover:underline">VIEW ALL</button>
          </div>
          
          <div className="p-6 space-y-4 flex-1 overflow-y-auto max-h-[400px]">
            {notices.length > 0 ? (
              notices.map((notice) => (
                <div key={notice.id} className="flex gap-4 group">
                  <div className="w-1 shrink-0 bg-primary/20 group-hover:bg-primary transition-colors rounded-full"></div>
                  <div>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">{formatDate(notice.createdAt)}</p>
                    <h4 className="text-xs font-bold text-slate-900 leading-tight mb-2 group-hover:text-primary transition-colors">{notice.title}</h4>
                    <p className="text-[10px] text-slate-600 line-clamp-2 leading-relaxed">{notice.content}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <Bell className="w-8 h-8 text-slate-100 mx-auto mb-2" />
                <p className="text-[10px] text-slate-400">No active notices.</p>
              </div>
            )}
          </div>
          {(isAdmin || isTeacher) && (
            <div className="p-5 bg-slate-50 border-t border-slate-100">
                <button className="w-full py-2 bg-primary text-white text-[10px] font-bold rounded-lg shadow-sm hover:bg-primary-light transition-all uppercase tracking-widest">
                  Post New Notice
                </button>
            </div>
          )}
        </div>

        {/* Center: Daily Routine */}
        <div className="lg:col-span-1 bg-white rounded-2xl card-shadow border border-slate-100 flex flex-col overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <span className="text-primary text-lg">📖</span> Today's Schedule
            </h3>
          </div>
          <div className="p-6 space-y-3">
             <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100 transition-all hover:border-primary/10">
                <div className="flex items-center gap-3">
                  <span className="text-xl">🌅</span>
                  <div>
                    <p className="text-xs font-bold text-slate-900">Fajr Session</p>
                    <p className="text-[10px] text-slate-500 font-medium">05:15 AM - 07:00 AM</p>
                  </div>
                </div>
                <span className="text-[9px] text-emerald-600 font-bold uppercase tracking-widest">Complete</span>
             </div>
             
             <div className="flex items-center justify-between p-4 rounded-xl bg-emerald-50 border border-emerald-100">
                <div className="flex items-center gap-3">
                  <span className="text-xl">🕌</span>
                  <div>
                    <p className="text-xs font-bold text-slate-900">Hifz Revision</p>
                    <p className="text-[10px] text-slate-600 font-medium">08:30 AM - 12:00 PM</p>
                  </div>
                </div>
                <span className="text-[9px] text-primary font-bold animate-pulse uppercase tracking-widest">Ongoing</span>
             </div>

             <div className="flex items-center justify-between p-4 rounded-xl bg-white border border-slate-100">
                <div className="flex items-center gap-3">
                  <span className="text-xl">🍱</span>
                  <div>
                    <p className="text-xs font-bold text-slate-900">Lunch Break</p>
                    <p className="text-[10px] text-slate-600 font-medium">12:00 PM - 01:30 PM</p>
                  </div>
                </div>
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Upcoming</span>
             </div>
          </div>
           <div className="p-5 mt-auto bg-slate-50 border-t border-slate-100 text-center">
                <p className="text-[10px] text-slate-400 font-medium">Daily routine resets at midnight.</p>
            </div>
        </div>

        {/* Right Detail Panel */}
        <div className="lg:col-span-1 space-y-6 flex flex-col">
          <div className="bg-primary text-white p-8 rounded-2xl shadow-xl relative overflow-hidden flex-1 flex flex-col justify-center text-center">
             <div className="mb-4 opacity-30 flex justify-center">
                <div className="w-10 h-10 border border-white rotate-45 flex items-center justify-center">
                   <span className="text-xs font-serif -rotate-45 font-bold">۞</span>
                </div>
             </div>
             <p className="font-serif italic text-lg leading-relaxed text-emerald-50">
               "Verily, with hardship comes ease."
             </p>
             <p className="text-[10px] text-emerald-300/60 mt-4 tracking-widest font-bold uppercase">
               Surah Ash-Sharh [94:6]
             </p>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-lg">
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-[11px] font-bold text-slate-600 uppercase tracking-widest">Islamic Calendar</h4>
              <span className="bg-emerald-100 text-emerald-900 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">1447 AH</span>
            </div>
            <div className="flex justify-between items-center">
              <div className="text-center bg-slate-100 rounded-2xl p-3 w-20 border border-slate-200">
                <p className="text-[10px] text-slate-600 font-bold uppercase mb-1">Shawwal</p>
                <p className="text-2xl font-bold text-primary font-serif">04</p>
              </div>
              <div className="h-10 w-[1px] bg-slate-200 mx-2"></div>
              <div className="flex-1 pl-2">
                <p className="text-xs font-bold text-slate-900 uppercase">Islamic New Year</p>
                <p className="text-[10px] text-slate-500 mt-1 font-medium">Upcoming observance in 18 days</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Moon({ className }: { className?: string }) {
  return (
    <svg 
      className={className} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>
    </svg>
  );
}
