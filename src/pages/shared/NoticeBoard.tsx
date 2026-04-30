import React, { useState, useEffect } from 'react';
import { collection, addDoc, query, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth, handleFirestoreError, OperationType } from '../../contexts/AuthContext';
import { Notice } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, Megaphone, X } from 'lucide-react';
import { formatDate } from '../../lib/utils';

export default function NoticeBoard() {
  const { profile, isAdmin, isTeacher, isApproved } = useAuth();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (!isApproved) return;
    const path = 'notices';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      setNotices(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Notice)));
    }, (err) => handleFirestoreError(err, OperationType.GET, path));
    return () => unsub();
  }, [isApproved]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;
    
    await addDoc(collection(db, 'notices'), {
      title,
      content,
      authorId: profile?.uid,
      authorName: profile?.name,
      authorRole: profile?.role,
      createdAt: new Date().toISOString()
    });
    
    setTitle('');
    setContent('');
    setShowForm(false);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this notice?')) {
      await deleteDoc(doc(db, 'notices', id));
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 font-serif">Notice Board</h1>
          <p className="text-slate-500 text-sm">Official announcements and academy updates.</p>
        </div>
        {(isAdmin || isTeacher) && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 bg-primary text-white px-6 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-primary/20 hover:bg-primary-light transition-all uppercase tracking-widest"
          >
            <Plus className="w-4 h-4" /> Post Notice
          </button>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white w-full max-w-lg rounded-[40px] p-10 card-shadow border border-slate-100 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-8 opacity-5">
                 <div className="w-16 h-16 border-2 border-primary rotate-45"></div>
              </div>

              <button 
                onClick={() => setShowForm(false)}
                className="absolute top-6 right-6 text-slate-300 hover:text-primary transition-colors p-2"
              >
                <X className="w-6 h-6" />
              </button>

              <h2 className="text-2xl font-bold text-slate-900 mb-8 font-serif">Create Announcement</h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Headline</label>
                  <input
                    type="text"
                    required
                    placeholder="E.G. RAMADAN TIMINGS RELEASED"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-[11px] font-bold transition-all focus:bg-white focus:border-primary focus:ring-0 outline-none uppercase tracking-widest placeholder:text-slate-400 shadow-sm text-slate-800"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Detail Content</label>
                  <textarea
                    required
                    placeholder="Provide comprehensive details about this notice..."
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-[24px] text-sm min-h-[140px] transition-all focus:bg-white focus:border-primary focus:ring-0 outline-none placeholder:text-slate-400 text-slate-800"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                  />
                </div>
                <div className="flex gap-4 pt-4">
                  <button 
                   type="button" 
                   onClick={() => setShowForm(false)}
                   className="flex-1 py-4 rounded-2xl text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-colors border border-transparent hover:border-slate-100"
                  >
                    Discard
                  </button>
                  <button 
                   type="submit" 
                   className="flex-[2] bg-primary text-white py-4 rounded-2xl text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-primary/20 hover:bg-primary-light transition-all transform hover:-translate-y-0.5"
                  >
                    Publish Now
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-6">
        {notices.map((notice) => (
          <motion.div 
            layout
            key={notice.id} 
            className="bg-white rounded-[32px] card-shadow border border-slate-100 overflow-hidden group hover:border-primary/20 transition-all"
          >
            <div className="p-8">
              <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-2">
                   <div className="w-1.5 h-1.5 bg-primary rounded-full"></div>
                   <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                     {formatDate(notice.createdAt)}
                   </span>
                </div>
                {(isAdmin || notice.authorId === profile?.uid) && (
                  <button
                    onClick={() => handleDelete(notice.id)}
                    className="p-2 text-slate-200 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                    title="Remove notice"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              
              <h3 className="text-xl font-bold text-slate-900 mb-3 font-serif group-hover:text-primary transition-colors">
                {notice.title}
              </h3>
              <p className="text-slate-600 leading-relaxed text-sm mb-8 line-clamp-3 group-hover:line-clamp-none transition-all duration-500 font-medium">
                {notice.content}
              </p>
              
              <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-[10px] font-bold text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-sm">
                    {notice.authorName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-900 uppercase tracking-tight">{notice.authorName}</p>
                    <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">{notice.authorRole}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-40 group-hover:opacity-100 transition-opacity">
                   <Megaphone className="w-3 h-3 text-primary" />
                   <span className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">Verified Publication</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
        {notices.length === 0 && (
          <div className="text-center py-20 bg-white rounded-[40px] border border-dashed border-slate-200 text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] card-shadow">
             The board is clear. No active announcements to display.
          </div>
        )}
      </div>
    </div>
  );
}
