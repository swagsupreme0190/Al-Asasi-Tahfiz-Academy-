import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, where, orderBy, addDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth, handleFirestoreError, OperationType } from '../../contexts/AuthContext';
import { Message, UserProfile } from '../../types';
import { User, Send, Search, MessageSquare } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';

export default function Messages() {
  const { profile, isAdmin, isApproved } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!isApproved) return;
    const path = 'users';
    const q = query(collection(db, path), where('status', '==', 'approved'));
    const unsub = onSnapshot(q, (snap) => {
      setUsers(snap.docs.map(doc => ({ uid: doc.id, ...doc.data() } as UserProfile)).filter(u => u.uid !== profile?.uid));
    }, (err) => handleFirestoreError(err, OperationType.GET, path));
    return () => unsub();
  }, [profile?.uid, isApproved]);

  useEffect(() => {
    if (!selectedUser || !profile || !isApproved) return;

    const messagesPath = 'messages';
    // Fetch messages between two users
    const q1 = query(
      collection(db, messagesPath),
      where('fromId', 'in', [profile.uid, selectedUser.uid]),
      where('toId', 'in', [profile.uid, selectedUser.uid]),
      orderBy('createdAt', 'asc')
    );
    
    const unsub = onSnapshot(q1, (snap) => {
      setMessages(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message)));
    }, (err) => handleFirestoreError(err, OperationType.GET, messagesPath));
    
    return () => unsub();
  }, [selectedUser, profile, isApproved]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser || !profile) return;

    await addDoc(collection(db, 'messages'), {
      fromId: profile.uid,
      toId: selectedUser.uid,
      content: newMessage,
      status: 'sent',
      createdAt: new Date().toISOString()
    });

    setNewMessage('');
  };

  const filteredUsers = users.filter(u => u.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-120px)] flex bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
      {/* User List Sidebar */}
      <div className="w-full md:w-80 border-r border-slate-100 flex flex-col bg-slate-50/50">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-xl font-bold text-primary font-serif mb-4">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary outline-none"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {filteredUsers.map(user => (
            <button
              key={user.uid}
              onClick={() => setSelectedUser(user)}
              className={cn(
                "w-full p-4 flex items-center gap-3 hover:bg-white transition-colors border-l-4",
                selectedUser?.uid === user.uid ? "bg-white border-primary" : "border-transparent"
              )}
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                {user.name.charAt(0)}
              </div>
              <div className="text-left overflow-hidden">
                <p className="font-bold text-slate-800 text-sm truncate">{user.name}</p>
                <p className="text-[10px] text-slate-400 font-bold uppercase">{user.role}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col relative">
        {selectedUser ? (
          <>
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-center gap-4 bg-white sticky top-0 z-10">
              <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold">
                {selectedUser.name.charAt(0)}
              </div>
              <div>
                <h3 className="font-bold text-slate-800">{selectedUser.name}</h3>
                <p className="text-xs text-primary font-medium capitalize">{selectedUser.role}</p>
              </div>
            </div>

            {/* Messages List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/30">
              {messages.map((msg) => (
                <div 
                  key={msg.id}
                  className={cn(
                    "flex flex-col max-w-[70%]",
                    msg.fromId === profile?.uid ? "ml-auto items-end" : "mr-auto items-start"
                  )}
                >
                  <div className={cn(
                    "px-4 py-2 rounded-2xl text-sm shadow-sm",
                    msg.fromId === profile?.uid 
                      ? "bg-primary text-white rounded-br-none" 
                      : "bg-white text-slate-700 border border-slate-100 rounded-bl-none"
                  )}>
                    {msg.content}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1 uppercase font-bold tracking-widest">
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              ))}
            </div>

            {/* Input Form */}
            <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-100 flex gap-2">
              <input
                type="text"
                placeholder="Type a message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-1 px-6 py-3 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-primary h-12"
              />
              <button
                type="submit"
                className="bg-primary text-white px-6 rounded-2xl hover:bg-primary-light transition-all flex items-center justify-center"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-300 p-12">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <MessageSquare className="w-10 h-10" />
            </div>
            <p className="text-lg font-serif">Select a user to start messaging</p>
            <p className="text-sm mt-2">Connecting teachers and students together.</p>
          </div>
        )}
      </div>
    </div>
  );
}
