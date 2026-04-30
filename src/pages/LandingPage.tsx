import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { GraduationCap, BookOpen, Users, Bell, ArrowRight, ShieldCheck, Moon } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50 overflow-hidden">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 py-6 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <GraduationCap className="text-primary w-8 h-8" />
          <span className="font-bold text-2xl font-serif text-primary">Al-Asasi</span>
        </div>
        <div className="flex gap-4">
          <Link to="/login" className="text-slate-600 font-medium hover:text-primary transition-colors">Login</Link>
          <Link to="/login" className="bg-primary text-white px-6 py-2 rounded-full font-medium hover:bg-primary-light transition-all shadow-md">Get Started</Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-20 pb-32 px-6">
        <div className="absolute inset-0 islamic-pattern z-0"></div>
        <div className="max-w-7xl mx-auto relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block bg-primary/10 text-primary px-4 py-1.5 rounded-full text-sm font-bold mb-6">
              Official Management Portal
            </span>
            <h1 className="text-5xl md:text-7xl font-bold font-serif text-slate-900 mb-8 leading-tight">
              Empowering Education with <br />
              <span className="text-primary italic">Islamic Values</span>
            </h1>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-12">
              A comprehensive digital platform for Al-Asasi Tafiz Academy students, teachers, and administrators. Manage routines, results, and learning materials in one secure place.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/login" className="flex items-center justify-center gap-2 bg-primary text-white text-lg font-bold px-10 py-4 rounded-xl hover:bg-primary-light transition-all shadow-lg hover:shadow-xl">
                Enter Academy <ArrowRight className="w-5 h-5" />
              </Link>
              <button className="flex items-center justify-center gap-2 bg-white text-slate-800 text-lg font-bold px-10 py-4 rounded-xl hover:bg-slate-100 transition-all border border-slate-200">
                Contact Admin
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="bg-white py-24 px-6 border-y border-slate-100">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-12">
            {[
              { icon: BookOpen, title: "Academic Management", desc: "Access class routines, syllabus, and study materials anytime, anywhere." },
              { icon: Bell, title: "Real-time Notices", desc: "Stay updated with important announcements and event notifications instantly." },
              { icon: ShieldCheck, title: "Secure Results", desc: "Private access to exam results for students and simple upload for teachers." },
              { icon: Users, title: "Collaborative Panel", desc: "Dedicated dashboards for Admin, Teachers, and Students to work efficiently." },
              { icon: Moon, title: "Islamic Integration", desc: "Includes Islamic calendar, reminders, and integrated Tafiz tracking." },
              { icon: GraduationCap, title: "Modern Learning", desc: "Digital assignment submission and attendance tracking built for efficiency." },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group p-8 rounded-2xl bg-slate-50 hover:bg-primary transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-xl bg-white flex items-center justify-center mb-6 shadow-sm group-hover:scale-110 transition-transform">
                  <feature.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-bold mb-4 text-slate-900 group-hover:text-white transition-colors">{feature.title}</h3>
                <p className="text-slate-600 group-hover:text-white/80 transition-colors leading-relaxed">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Footer Section */}
      <section className="py-24 px-6 bg-primary text-white text-center">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold font-serif mb-12">Trusted by Al-Asasi Academy Staff & Students</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div>
              <div className="text-4xl font-bold mb-2">100%</div>
              <div className="text-sm opacity-70">Secure Data</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">24/7</div>
              <div className="text-sm opacity-70">Accessibility</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">Role</div>
              <div className="text-sm opacity-70">Controlled</div>
            </div>
            <div>
              <div className="text-4xl font-bold mb-2">Modern</div>
              <div className="text-sm opacity-70">UI/UX</div>
            </div>
          </div>
        </div>
      </section>
      
      <footer className="py-12 bg-slate-900 text-white/60 text-center text-sm">
        <div className="flex items-center justify-center gap-2 mb-4 text-white">
          <GraduationCap className="w-6 h-6" />
          <span className="font-bold text-lg font-serif">Al-Asasi Tafiz Academy</span>
        </div>
        <p>© 2026 Al-Asasi Tafiz Academy. All rights reserved.</p>
        <div className="mt-4 flex justify-center gap-6">
          <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-white transition-colors">Support</a>
        </div>
      </footer>
    </div>
  );
}
