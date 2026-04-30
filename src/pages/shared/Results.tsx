import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, addDoc, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth, handleFirestoreError, OperationType } from '../../contexts/AuthContext';
import { Result, UserProfile } from '../../types';
import { motion } from 'motion/react';
import { GraduationCap, Search, Plus, Filter, Download } from 'lucide-react';
import { cn, formatDate } from '../../lib/utils';

export default function Results() {
  const { profile, isAdmin, isTeacher, isStudent, isApproved } = useAuth();
  const [results, setResults] = useState<Result[]>([]);
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Form state
  const [studentId, setStudentId] = useState('');
  const [subject, setSubject] = useState('');
  const [examType, setExamType] = useState('Final Exam');
  const [marks, setMarks] = useState(0);
  const [total, setTotal] = useState(100);

  useEffect(() => {
    if (!isApproved) return;

    let q;
    const resultsPath = 'results';
    if (isStudent) {
      q = query(collection(db, resultsPath), where('studentId', '==', profile?.uid), orderBy('date', 'desc'));
    } else {
      q = query(collection(db, resultsPath), orderBy('date', 'desc'));
    }

    const unsubResults = onSnapshot(q, (snap) => {
      setResults(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Result)));
    }, (err) => handleFirestoreError(err, OperationType.GET, resultsPath));

    let unsubStudents: (() => void) | undefined;
    if (isTeacher || isAdmin) {
      const usersPath = 'users';
      const qStudents = query(collection(db, usersPath), where('role', '==', 'student'), where('status', '==', 'approved'));
      unsubStudents = onSnapshot(qStudents, (snap) => {
        setStudents(snap.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile)));
      }, (err) => handleFirestoreError(err, OperationType.GET, usersPath));
    }

    return () => {
      unsubResults();
      if (unsubStudents) unsubStudents();
    };
  }, [isStudent, profile?.uid, isAdmin, isTeacher, isApproved]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId || !subject) return;

    await addDoc(collection(db, 'results'), {
      studentId,
      teacherId: profile?.uid,
      subject,
      examType,
      marks: Number(marks),
      total: Number(total),
      grade: calculateGrade(marks, total),
      date: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    });

    setShowAddForm(false);
  };

  const calculateGrade = (m: number, t: number) => {
    const p = (m / t) * 100;
    if (p >= 80) return 'A+';
    if (p >= 70) return 'A';
    if (p >= 60) return 'A-';
    if (p >= 50) return 'B';
    if (p >= 40) return 'C';
    return 'F';
  };

  return (
    <div className="max-w-6xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 font-serif">Academic Results</h1>
          <p className="text-slate-500 text-sm">Secure record of student performance and grades.</p>
        </div>
        {(isAdmin || isTeacher) && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-2 bg-primary text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-primary/20 hover:bg-primary-light transition-all uppercase tracking-widest"
          >
            <Plus className="w-4 h-4" /> Upload Result
          </button>
        )}
      </div>

      {showAddForm && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-8 rounded-[32px] card-shadow border border-slate-100 mb-8"
        >
          <h2 className="text-xl font-bold text-slate-800 mb-6 font-serif">Enter New Record</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Select Student</label>
              <select 
                value={studentId} 
                onChange={e => setStudentId(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:bg-white focus:border-primary transition-all"
              >
                <option value="">Choosing student...</option>
                {students.map(s => <option key={s.uid} value={s.uid}>{s.name} ({s.role})</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Subject</label>
              <input 
                type="text" 
                value={subject} 
                onChange={e => setSubject(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:bg-white focus:border-primary transition-all uppercase tracking-wider"
                placeholder="E.G. HIFZ, TAJWEED"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Exam Type</label>
              <select value={examType} onChange={e => setExamType(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:bg-white focus:border-primary transition-all">
                <option>Monthly Test</option>
                <option>Mid-Term Exam</option>
                <option>Final Exam</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Marks Obtained</label>
              <input type="number" value={marks} onChange={e => setMarks(Number(e.target.value))} className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:bg-white focus:border-primary transition-all" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Total Marks</label>
              <input type="number" value={total} onChange={e => setTotal(Number(e.target.value))} className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-xs font-bold text-slate-700 outline-none focus:bg-white focus:border-primary transition-all" />
            </div>
            <div className="flex items-end">
              <button type="submit" className="w-full bg-primary text-white py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest shadow-md shadow-primary/10 hover:bg-primary-light transition-all">Save Record</button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="grid gap-6">
        {results.length > 0 ? results.map((res) => (
          <div key={res.id} className="bg-white p-6 rounded-3xl card-shadow border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6 hover:border-primary/20 transition-all group">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center text-primary border border-emerald-100 group-hover:bg-primary group-hover:text-white transition-all">
                <GraduationCap className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-lg font-serif">{res.subject}</h3>
                <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mt-1">{res.examType} • {formatDate(res.date)}</p>
                {!isStudent && (
                  <p className="text-[10px] text-primary font-bold mt-2 uppercase tracking-tight">
                    Student ID: {res.studentId.substring(0, 8)}...
                  </p>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-12 bg-slate-100 px-8 py-4 rounded-[24px] border border-slate-200">
              <div className="text-center">
                <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-1">Score</p>
                <p className="text-2xl font-bold text-slate-900">{res.marks}<span className="text-sm text-slate-500">/{res.total}</span></p>
              </div>
              <div className="text-center border-l border-slate-200 pl-8">
                <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-1">Grade</p>
                <p className={cn(
                  "text-2xl font-bold font-serif",
                  res.grade === 'F' ? "text-red-600" : "text-emerald-700"
                )}>{res.grade}</p>
              </div>
            </div>

            <button className="flex items-center gap-2 text-slate-400 hover:text-primary transition-colors text-[10px] font-bold uppercase tracking-widest border-l border-slate-100 pl-6 h-full">
              <Download className="w-4 h-4" /> Download Result
            </button>
          </div>
        )) : (
          <div className="text-center py-20 bg-white rounded-[40px] border border-dashed border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-[0.2em] card-shadow">
            No result records available in the portal.
          </div>
        )}
      </div>
    </div>
  );
}
