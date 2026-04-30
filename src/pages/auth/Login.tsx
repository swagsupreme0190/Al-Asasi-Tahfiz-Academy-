import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, googleProvider, db } from '../../lib/firebase';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import { GraduationCap, Mail, Lock, User, CheckCircle2 } from 'lucide-react';
import { UserRole } from '../../types';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const ADMIN_EMAIL = 'mdmasfik71@gmail.com';

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const { user } = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(doc(db, 'users', user.uid), {
          email,
          name,
          role,
          status: (email === ADMIN_EMAIL) ? 'approved' : 'pending',
          createdAt: new Date().toISOString()
        });
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const { user } = await signInWithPopup(auth, googleProvider);
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (!userDoc.exists()) {
        // New user from Google
        setIsLogin(false); 
        await setDoc(doc(db, 'users', user.uid), {
          email: user.email,
          name: user.displayName || '',
          role: 'student',
          status: (user.email === ADMIN_EMAIL) ? 'approved' : 'pending',
          createdAt: new Date().toISOString()
        });
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="fixed inset-0 islamic-pattern pointer-events-none opacity-10"></div>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full z-10"
      >
        <div className="bg-white p-10 rounded-[40px] shadow-2xl border border-slate-200 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10">
             <div className="w-16 h-16 border-2 border-primary rotate-45"></div>
          </div>

          <div className="flex justify-center mb-8">
            <div className="w-20 h-20 bg-emerald-100 rounded-[28px] flex items-center justify-center border border-emerald-200 transform -rotate-3 transition-transform hover:rotate-0">
              <GraduationCap className="w-10 h-10 text-primary" />
            </div>
          </div>
          
          <h1 className="text-3xl font-bold text-slate-900 mb-2 font-serif">Al-Asasi Academy</h1>
          <p className="text-slate-600 text-[10px] font-bold uppercase tracking-[0.2em] mb-10">Educational Excellence Portal</p>
          
          {error && (
            <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-2xl text-[10px] font-bold border border-red-200 uppercase tracking-widest leading-relaxed">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 bg-white border-2 border-slate-200 py-4 px-6 rounded-2xl text-sm font-bold text-slate-700 hover:bg-slate-50 hover:border-primary/40 transition-all group disabled:opacity-50"
            >
              <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5 grayscale group-hover:grayscale-0 transition-all" />
              Sign in with Google
            </button>
            <div className="relative py-4 flex items-center">
                <div className="flex-1 border-t border-slate-200"></div>
                <span className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-white">or use credentials</span>
                <div className="flex-1 border-t border-slate-200"></div>
            </div>
            
            <form onSubmit={handleAuth} className="space-y-4 text-left">
              {!isLogin && (
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    placeholder="FULL NAME"
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold transition-all focus:bg-white focus:border-primary focus:ring-0 uppercase tracking-widest placeholder:text-slate-400 text-slate-800"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              )}
              {!isLogin && (
                <div className="grid grid-cols-3 gap-2 py-2">
                  {(['student', 'teacher', 'admin'] as UserRole[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={cn(
                        "py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest border transition-all",
                        role === r 
                          ? "bg-primary border-primary text-white shadow-lg shadow-primary/30" 
                          : "bg-white border-slate-200 text-slate-500 hover:border-slate-400"
                      )}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              )}
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="email"
                  required
                  placeholder="EMAIL ADDRESS"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold transition-all focus:bg-white focus:border-primary focus:ring-0 uppercase tracking-widest placeholder:text-slate-400 text-slate-800"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  required
                  placeholder="PASSWORD"
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold transition-all focus:bg-white focus:border-primary focus:ring-0 uppercase tracking-widest placeholder:text-slate-400 text-slate-800"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-white py-4 rounded-2xl text-xs font-bold uppercase tracking-[0.2em] shadow-lg shadow-primary/30 hover:bg-primary-light transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50"
              >
                {loading ? 'Validating...' : (isLogin ? 'Grant Access' : 'Create Account')}
              </button>
            </form>
          </div>

          <p className="mt-10 text-[11px] text-slate-500 font-bold uppercase tracking-widest">
            {isLogin ? "New to the portal?" : "Already registered?"}{' '}
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-primary hover:underline ml-1"
            >
              {isLogin ? 'Join Al-Asasi' : 'Access Hub'}
            </button>
          </p>
        </div>
        
        <div className="mt-8 text-center">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.3em] leading-relaxed">
              Session 2026 • Al-Asasi Educational Framework
            </p>
        </div>
      </motion.div>
    </div>
  );
}
