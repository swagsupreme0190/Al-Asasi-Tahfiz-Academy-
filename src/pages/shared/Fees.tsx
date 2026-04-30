import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, updateDoc, doc, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { Fee, UserProfile } from '../../types';
import { CreditCard, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { cn, formatDate } from '../../lib/utils';

export default function Fees() {
  const { profile, isAdmin, isStudent } = useAuth();
  const [fees, setFees] = useState<Fee[]>([]);
  const [students, setStudents] = useState<UserProfile[]>([]);

  useEffect(() => {
    let q;
    if (isStudent) {
      q = query(collection(db, 'fees'), where('studentId', '==', profile?.uid));
    } else {
      q = query(collection(db, 'fees'));
    }

    const unsub = onSnapshot(q, (snap) => {
      setFees(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Fee)));
    });

    if (isAdmin) {
      const qS = query(collection(db, 'users'), where('role', '==', 'student'), where('status', '==', 'approved'));
      const unsubS = onSnapshot(qS, (snap) => {
        setStudents(snap.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile)));
      });
      return () => { unsub(); unsubS(); };
    }

    return () => unsub();
  }, [isStudent, profile?.uid, isAdmin]);

  const handleMarkPaid = async (feeId: string) => {
    if (confirm('Mark this fee as paid?')) {
      await updateDoc(doc(db, 'fees', feeId), {
        status: 'paid',
        paidAt: new Date().toISOString()
      });
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-primary font-serif">Fee Management</h1>
        <p className="text-slate-500">View payment history and manage academy fees.</p>
      </div>

      <div className="grid gap-6">
        {fees.length > 0 ? fees.map((fee) => (
          <div key={fee.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className={cn(
                "w-12 h-12 rounded-full flex items-center justify-center",
                fee.status === 'paid' ? "bg-green-100 text-green-600" : "bg-orange-100 text-orange-600"
              )}>
                <CreditCard className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 text-lg">{fee.month} {fee.year}</h3>
                <p className="text-sm text-slate-500">Registration Fee / Monthly Tuition</p>
                {!isStudent && (
                  <p className="text-xs font-bold text-primary">Student: {students.find(s => s.uid === fee.studentId)?.name || 'Loading...'}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-12 border-l border-slate-100 pl-8">
               <div className="text-center">
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Amount</p>
                 <p className="text-xl font-bold text-slate-800">${fee.amount}</p>
               </div>
               <div className="text-center border-l border-slate-100 pl-8">
                 <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Status</p>
                 <div className={cn(
                   "flex items-center gap-2 font-bold text-sm",
                   fee.status === 'paid' ? "text-green-600" : "text-orange-500"
                 )}>
                   {fee.status === 'paid' ? <CheckCircle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                   <span className="capitalize">{fee.status}</span>
                 </div>
               </div>
            </div>

            {isAdmin && fee.status === 'pending' && (
              <button 
                onClick={() => handleMarkPaid(fee.id)}
                className="bg-primary text-white px-6 py-2 rounded-xl font-bold shadow-md hover:bg-primary-light transition-all"
              >
                Mark as Paid
              </button>
            )}
            
            {fee.status === 'paid' && fee.paidAt && (
              <div className="text-right">
                <p className="text-xs text-slate-400 italic">Paid on {formatDate(fee.paidAt)}</p>
              </div>
            )}
          </div>
        )) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
            <AlertCircle className="w-16 h-16 text-slate-100 mx-auto mb-4" />
            <p className="text-slate-400 font-medium">No fee records found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
