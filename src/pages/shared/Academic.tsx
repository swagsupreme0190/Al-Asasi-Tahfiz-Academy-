import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, addDoc, orderBy, where, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { Routine, Assignment, Submission } from '../../types';
import { motion } from 'motion/react';
import { Calendar, BookOpen, Clock, Plus, Trash2, Send, CheckCircle } from 'lucide-react';
import { formatDate, cn } from '../../lib/utils';

export default function Academic() {
  const [activeTab, setActiveTab] = useState<'routine' | 'assignments'>('routine');
  const { profile, isAdmin, isTeacher, isStudent } = useAuth();
  
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  
  useEffect(() => {
    // Routine fetch
    const qRoutine = query(collection(db, 'routines'), orderBy('startTime', 'asc'));
    const unsubRoutine = onSnapshot(qRoutine, (snap) => {
      setRoutines(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Routine)));
    });

    // Assignments fetch
    const qAssign = query(collection(db, 'assignments'), orderBy('createdAt', 'desc'));
    const unsubAssign = onSnapshot(qAssign, (snap) => {
      setAssignments(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Assignment)));
    });

    return () => { unsubRoutine(); unsubAssign(); };
  }, []);

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const RoutineTab = () => (
    <div className="space-y-8">
      {days.map(day => (
        <div key={day} className="space-y-4">
          <h3 className="font-bold text-primary flex items-center gap-2 px-2 border-l-4 border-primary">
            {day}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {routines.filter(r => r.day === day).map(item => (
              <div key={item.id} className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm relative group">
                <div className="flex justify-between items-start mb-3">
                  <div className="p-2 bg-primary/5 rounded-lg text-primary">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <span className="text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded uppercase">
                    {item.class}
                  </span>
                </div>
                <h4 className="font-bold text-slate-800 mb-1">{item.subject}</h4>
                <div className="flex items-center gap-2 text-slate-400 text-xs mb-4">
                  <Clock className="w-3 h-3" /> {item.startTime} - {item.endTime}
                </div>
                {isAdmin && (
                  <button onClick={() => deleteDoc(doc(db, 'routines', item.id))} className="absolute top-2 right-2 text-slate-200 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
            {routines.filter(r => r.day === day).length === 0 && (
              <div className="p-4 text-xs text-slate-400 italic">No classes scheduled.</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );

  const AssignmentTab = () => (
    <div className="space-y-6">
      {assignments.map(item => (
        <div key={item.id} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:border-primary/20 transition-all">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h4 className="text-xl font-bold text-slate-800 mb-1">{item.title}</h4>
              <p className="text-sm text-slate-500 leading-relaxed max-w-2xl">{item.description}</p>
            </div>
            <div className="text-right">
              <span className={cn(
                "px-3 py-1 rounded-full text-xs font-bold uppercase",
                item.status === 'active' ? "bg-green-100 text-green-600" : "bg-slate-100 text-slate-500"
              )}>
                {item.status}
              </span>
              <p className="text-[10px] text-slate-400 mt-2 font-bold uppercase tracking-widest">Class: {item.class}</p>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-slate-50">
            <div className="flex items-center gap-4 text-slate-500 text-sm">
              <div className="flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                Due: {formatDate(item.dueDate)}
              </div>
            </div>
            
            <div className="flex gap-2">
              {isStudent && item.status === 'active' && (
                <button className="flex items-center gap-2 bg-primary text-white px-6 py-2 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all">
                  <Send className="w-4 h-4" /> Submit
                </button>
              )}
              {isAdmin || isTeacher && (
                <button onClick={() => deleteDoc(doc(db, 'assignments', item.id))} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
      {assignments.length === 0 && (
        <div className="text-center py-20 text-slate-400">No assignments posted yet.</div>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-primary font-serif">Academic Portal</h1>
        <p className="text-slate-500">Access class routines and manage assignments.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 p-1.5 bg-slate-200/50 rounded-2xl w-fit mb-8">
        <button
          onClick={() => setActiveTab('routine')}
          className={cn(
            "px-8 py-2 rounded-xl text-sm font-bold transition-all",
            activeTab === 'routine' ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-700"
          )}
        >
          Class Routine
        </button>
        <button
          onClick={() => setActiveTab('assignments')}
          className={cn(
            "px-8 py-2 rounded-xl text-sm font-bold transition-all",
            activeTab === 'assignments' ? "bg-white text-primary shadow-sm" : "text-slate-500 hover:text-slate-700"
          )}
        >
          Assignments
        </button>
      </div>

      {activeTab === 'routine' ? <RoutineTab /> : <AssignmentTab />}
    </div>
  );
}
