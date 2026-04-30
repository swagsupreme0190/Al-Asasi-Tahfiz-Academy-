import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Moon, Star, Bell, Calendar as CalIcon, BookOpen } from 'lucide-react';
import { collection, query, limit, onSnapshot } from 'firebase/firestore';
import { db } from '../../lib/firebase';

export default function IslamicCenter() {
  const [reminders, setReminders] = useState([
    { title: "Daily Dhikr", content: "Don't forget to complete your morning and evening Adhkar for protection and peace." },
    { title: "Punctuality", content: "The most beloved deed to Allah is prayer at its earliest time." },
    { title: "Brotherhood", content: "None of you truly believes until he loves for his brother what he loves for himself." }
  ]);

  const [upcomingEvents, setUpcomingEvents] = useState([
    { title: "Ramadan Prep Workshop", date: "2026-05-15", type: "Webinar" },
    { title: "Academy Annual Jalsa", date: "2026-06-10", type: "Onsite" },
    { title: "Islamic New Year", date: "2026-07-16", type: "Holiday" }
  ]);

  return (
    <div className="max-w-7xl mx-auto">
      <div className="relative h-64 rounded-[40px] bg-primary overflow-hidden flex items-center justify-center text-white mb-12 shadow-2xl">
        <div className="absolute inset-0 islamic-pattern opacity-20"></div>
        <div className="relative z-10 text-center px-6">
          <Moon className="w-16 h-16 text-accent mb-4 mx-auto" />
          <h1 className="text-4xl md:text-5xl font-bold font-serif mb-2">Islamic Center</h1>
          <p className="text-white/80 max-w-xl mx-auto italic font-serif">"Verily, in the remembrance of Allah do hearts find rest." (13:28)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Daily Reminders */}
        <div className="lg:col-span-2 space-y-8">
          <h2 className="text-2xl font-bold text-primary flex items-center gap-3 font-serif">
            <Star className="w-6 h-6" /> Daily Wisdom
          </h2>
          <div className="grid gap-6">
            {reminders.map((r, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm relative group overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-2 h-full bg-primary opacity-0 group-hover:opacity-100 transition-all"></div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">{r.title}</h3>
                <p className="text-slate-600 leading-relaxed italic">"{r.content}"</p>
              </motion.div>
            ))}
          </div>

          <div className="bg-slate-900 text-white p-12 rounded-[40px] relative overflow-hidden">
             <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -mr-32 -mt-32"></div>
             <h3 className="text-2xl font-bold mb-6 font-serif">Quick Quran Access</h3>
             <p className="text-white/60 mb-8 leading-relaxed">Access Al-Quran with translation and audio to support your daily hifz and tajweed studies.</p>
             <button className="bg-accent text-slate-900 font-bold px-8 py-3 rounded-full hover:scale-105 transition-all shadow-lg">
               Read Al-Quran
             </button>
          </div>
        </div>

        {/* Calendar & Events Sidebar */}
        <div className="space-y-12">
           <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100">
             <h3 className="text-xl font-bold text-slate-800 mb-8 flex items-center gap-3">
               <CalIcon className="w-6 h-6 text-primary" /> Upcoming Events
             </h3>
             <div className="space-y-6">
               {upcomingEvents.map((evt, i) => (
                 <div key={i} className="flex gap-4">
                   <div className="w-14 h-14 bg-slate-50 rounded-2xl flex flex-col items-center justify-center border border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400">MAY</span>
                      <span className="text-lg font-bold text-slate-800">{15 + i}</span>
                   </div>
                   <div>
                     <h4 className="font-bold text-slate-800 text-sm">{evt.title}</h4>
                     <p className="text-xs text-primary font-bold">{evt.type}</p>
                   </div>
                 </div>
               ))}
             </div>
             <button className="w-full mt-10 py-3 border-2 border-primary/20 text-primary font-bold rounded-2xl hover:bg-primary hover:text-white transition-all">
               View All Events
             </button>
           </div>

           <div className="bg-white p-8 rounded-[40px] shadow-sm border border-slate-100 text-center">
             <BookOpen className="w-12 h-12 text-primary mx-auto mb-4" />
             <h3 className="font-bold text-slate-800 mb-2">Did You Know?</h3>
             <p className="text-xs text-slate-500 leading-normal">
               Tafiz refers to the process of memorizing the Holy Quran. At Al-Asasi, we blend classical methods with modern pedagogical tools.
             </p>
           </div>
        </div>
      </div>
    </div>
  );
}
