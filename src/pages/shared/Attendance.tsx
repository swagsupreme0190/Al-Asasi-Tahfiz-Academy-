import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, setDoc, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth, handleFirestoreError, OperationType } from '../../contexts/AuthContext';
import { Attendance, UserProfile } from '../../types';
import { Calendar, CheckCircle2, XCircle, Users, Clock } from 'lucide-react';
import { cn, formatDate } from '../../lib/utils';
import { motion } from 'motion/react';

export default function AttendancePage() {
  const { profile, isAdmin, isTeacher, isStudent, isApproved } = useAuth();
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<Attendance[]>([]);
  const [selectedClass, setSelectedClass] = useState('Hifz-A');
  const [presentUids, setPresentUids] = useState<string[]>([]);
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    if (!isApproved) return;

    const attendancePath = 'attendance';
    const usersPath = 'users';

    // If student, fetch their reports
    if (isStudent) {
      const q = query(collection(db, attendancePath), orderBy('date', 'desc'));
      const unsub = onSnapshot(q, (snap) => {
        setAttendanceRecords(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Attendance)));
      }, (err) => handleFirestoreError(err, OperationType.GET, attendancePath));
      return () => unsub();
    }

    // If teacher/admin, manage class
    const qStudents = query(collection(db, usersPath), where('role', '==', 'student'), where('status', '==', 'approved'));
    const unsubStudents = onSnapshot(qStudents, (snap) => {
      setStudents(snap.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile)));
    }, (err) => handleFirestoreError(err, OperationType.GET, usersPath));

    const qAttendance = query(collection(db, attendancePath), where('class', '==', selectedClass));
    const unsubAttendance = onSnapshot(qAttendance, (snap) => {
      setAttendanceRecords(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Attendance)));
    }, (err) => handleFirestoreError(err, OperationType.GET, attendancePath));

    return () => { unsubStudents(); unsubAttendance(); };
  }, [isStudent, selectedClass, profile?.uid, isApproved]);

  const toggleStudent = (uid: string) => {
    setPresentUids(prev => 
      prev.includes(uid) ? prev.filter(id => id !== uid) : [...prev, uid]
    );
  };

  const handleSaveAttendance = async () => {
    setSaveLoading(true);
    try {
      const date = new Date().toISOString().split('T')[0];
      const id = `${date}-${selectedClass}`;
      await setDoc(doc(db, 'attendance', id), {
        date,
        class: selectedClass,
        teacherId: profile?.uid,
        presentStudents: presentUids,
        createdAt: new Date().toISOString()
      });
      alert('Attendance saved successfully!');
    } catch (err) {
      console.error(err);
    } finally {
      setSaveLoading(false);
    }
  };

  const StudentReport = () => {
    const studentRecords = attendanceRecords.filter(r => r.presentStudents.includes(profile?.uid || ''));
    const totalDays = attendanceRecords.length;
    const presentDays = studentRecords.length;
    const percentage = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 0;

    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-8 rounded-[32px] border border-slate-200 card-shadow text-center">
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-2">Total Classes</p>
            <p className="text-4xl font-bold text-slate-900 font-serif">{totalDays}</p>
          </div>
          <div className="bg-white p-8 rounded-[32px] border border-slate-200 card-shadow text-center">
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-2">Days Present</p>
            <p className="text-4xl font-bold text-primary font-serif">{presentDays}</p>
          </div>
          <div className="bg-white p-8 rounded-[32px] border border-slate-200 card-shadow text-center">
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mb-2">Attendance %</p>
            <p className="text-4xl font-bold text-emerald-700 font-serif">{percentage}%</p>
          </div>
        </div>

        <div className="bg-white rounded-[32px] card-shadow border border-slate-200 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-100 border-b border-slate-200 text-slate-600 text-[10px] font-bold uppercase tracking-widest">
              <tr>
                <th className="px-8 py-5">Date</th>
                <th className="px-8 py-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {attendanceRecords.map(rec => (
                <tr key={rec.id} className="group hover:bg-slate-50 transition-colors">
                  <td className="px-8 py-5 text-slate-700 font-bold text-xs uppercase tracking-tight">{formatDate(rec.date)}</td>
                  <td className="px-8 py-5">
                    {rec.presentStudents.includes(profile?.uid || '') ? (
                      <span className="flex items-center gap-2 text-emerald-600 font-bold text-[10px] uppercase tracking-widest"><CheckCircle2 className="w-4 h-4" /> Present</span>
                    ) : (
                      <span className="flex items-center gap-2 text-red-300 font-bold text-[10px] uppercase tracking-widest"><XCircle className="w-4 h-4" /> Absent</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 font-serif">Attendance System</h1>
        <p className="text-slate-500 text-sm">Track and manage daily attendance records with precision.</p>
      </div>

      {isStudent ? <StudentReport /> : (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-[32px] card-shadow border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-100">
                <Users className="text-primary w-5 h-5" />
              </div>
              <select 
                value={selectedClass} 
                onChange={e => setSelectedClass(e.target.value)}
                className="bg-slate-50 border border-slate-100 rounded-2xl px-6 py-3 text-xs font-bold text-slate-700 outline-none focus:bg-white focus:border-primary transition-all uppercase tracking-widest"
              >
                <option>Hifz-A</option>
                <option>Hifz-B</option>
                <option>Tajweed Basic</option>
                <option>Islamic History</option>
              </select>
            </div>
            <div className="flex items-center gap-6">
               <div className="flex items-center gap-2 text-slate-600 text-[10px] font-bold uppercase tracking-widest">
                <Clock className="w-4 h-4" /> {new Date().toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase()}
               </div>
               <button 
                onClick={handleSaveAttendance}
                disabled={saveLoading}
                className="bg-primary text-white px-8 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-[0.2em] shadow-lg shadow-primary/20 hover:bg-primary-light transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50"
               >
                 {saveLoading ? 'Syncing...' : 'Submit Attendance'}
               </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {students.map(s => (
              <button
                key={s.uid}
                onClick={() => toggleStudent(s.uid)}
                className={cn(
                  "flex items-center justify-between p-5 rounded-[24px] border transition-all card-shadow group",
                  presentUids.includes(s.uid) 
                    ? "bg-emerald-50 border-emerald-200" 
                    : "bg-white border-slate-100 opacity-60 hover:opacity-100"
                )}
              >
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-xs border transition-all",
                    presentUids.includes(s.uid) ? "bg-primary border-primary text-white" : "bg-slate-50 border-slate-100 text-slate-400"
                  )}>
                    {s.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div className="text-left">
                    <p className={cn("font-bold text-xs uppercase tracking-tight", presentUids.includes(s.uid) ? "text-primary" : "text-slate-900")}>{s.name}</p>
                    <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest mt-0.5">{s.email.split('@')[0]}</p>
                  </div>
                </div>
                <div className={cn(
                  "w-6 h-6 rounded-lg flex items-center justify-center transition-all border",
                  presentUids.includes(s.uid) ? "bg-primary border-primary text-white" : "border-slate-200 text-slate-200"
                )}>
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
