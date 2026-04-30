import { useState, useEffect } from 'react';
import { collection, onSnapshot, doc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { UserProfile } from '../../types';
import { motion } from 'motion/react';
import { Check, X, Shield, Trash2, Search, Filter } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function UserManagement() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setUsers(snap.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile)));
    });
    return () => unsub();
  }, []);

  const handleStatus = async (uid: string, status: 'approved' | 'rejected') => {
    await updateDoc(doc(db, 'users', uid), { status });
  };

  const handleRoleTransfer = async (uid: string) => {
    if (confirm('Are you sure you want to promote this user to Admin? They will have full control.')) {
      await updateDoc(doc(db, 'users', uid), { role: 'admin' });
    }
  };

  const handleDelete = async (uid: string) => {
    if (confirm('Delete this user? This action is irreversible.')) {
      await deleteDoc(doc(db, 'users', uid));
    }
  };

  const filteredUsers = users.filter(u => {
    const matchesFilter = filter === 'all' || u.status === filter;
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || 
                          u.email.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-primary font-serif">Admin Control</h1>
        <p className="text-slate-500">Manage academy members, approvals, and system roles.</p>
      </div>

      <div className="bg-white p-6 rounded-3xl shadow-md border border-slate-200 flex flex-col md:flex-row gap-4 justify-between mb-8">
        <div className="flex gap-2 p-1 bg-slate-100 rounded-xl">
          {['all', 'pending', 'approved'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={cn(
                "px-6 py-2 rounded-lg text-xs font-bold capitalize transition-all tracking-widest",
                filter === f ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-slate-500 hover:text-primary"
              )}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-sm bg-slate-50 transition-all focus:bg-white"
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 text-[10px] font-bold uppercase tracking-[0.2em]">
                <th className="px-8 py-5">Portal Member</th>
                <th className="px-8 py-5">Designation</th>
                <th className="px-8 py-5">Access Status</th>
                <th className="px-8 py-5">Registration</th>
                <th className="px-8 py-5 text-right">Administrative</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredUsers.map((user) => (
                <tr key={user.uid} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center font-bold shadow-lg shadow-primary/10">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm uppercase tracking-tight">{user.name}</p>
                        <p className="text-[10px] text-slate-500 font-bold opacity-70 tracking-widest uppercase">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest border",
                      user.role === 'admin' ? "bg-purple-50 border-purple-200 text-purple-700" :
                      user.role === 'teacher' ? "bg-blue-50 border-blue-200 text-blue-700" : "bg-slate-50 border-slate-200 text-slate-700"
                    )}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-8 py-5">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest border",
                      user.status === 'approved' ? "bg-emerald-50 border-emerald-200 text-emerald-700" :
                      user.status === 'pending' ? "bg-orange-50 border-orange-200 text-orange-700" : "bg-red-50 border-red-200 text-red-700"
                    )}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-8 py-5 text-slate-600 text-[10px] font-bold uppercase tracking-widest">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center justify-end gap-3">
                      {user.status === 'pending' && (
                        <button 
                          onClick={() => handleStatus(user.uid, 'approved')}
                          className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all shadow-sm border border-emerald-100"
                          title="Approve"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      )}
                      {user.role !== 'admin' && (
                        <button 
                          onClick={() => handleRoleTransfer(user.uid)}
                          className="p-2.5 bg-purple-50 text-purple-600 rounded-xl hover:bg-purple-600 hover:text-white transition-all shadow-sm border border-purple-100"
                          title="Make Admin"
                        >
                          <Shield className="w-4 h-4" />
                        </button>
                      )}
                      <button 
                        onClick={() => handleDelete(user.uid)}
                        className="p-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm border border-red-100"
                        title="Delete User"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredUsers.length === 0 && (
            <div className="p-20 text-center text-slate-400 font-bold uppercase tracking-[0.3em] text-xs">
              No matching records discovered.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
