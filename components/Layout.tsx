
import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Briefcase, GraduationCap, Globe, Github, Sun, Moon, BookOpen, Layers, Terminal } from 'lucide-react';
import { AppView } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeView: AppView;
  setActiveView: (view: AppView) => void;
  isDark: boolean;
  toggleTheme: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeView, setActiveView, isDark, toggleTheme }) => {
  const navItems = [
    { id: 'analyzer', label: 'Analyzer', icon: Zap },
    { id: 'jobs', label: 'Market Jobs', icon: Briefcase },
    { id: 'campus', label: 'Campus', icon: GraduationCap },
    { id: 'insights', label: 'Insights', icon: Globe }
  ];

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-500 ${isDark ? 'bg-slate-950 text-slate-50' : 'bg-slate-50 text-slate-900'}`}>
      {/* Background Decor */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-50">
        <div className={`absolute top-[-10%] left-[-10%] w-[50%] h-[50%] blur-[120px] rounded-full transition-colors ${isDark ? 'bg-indigo-900/20' : 'bg-indigo-200/40'}`}></div>
        <div className={`absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] blur-[120px] rounded-full transition-colors ${isDark ? 'bg-purple-900/20' : 'bg-purple-200/40'}`}></div>
      </div>

      <header className={`sticky top-0 z-50 border-b px-4 md:px-8 py-3 transition-colors ${isDark ? 'glass-dark border-white/5' : 'bg-white/80 backdrop-blur-md border-slate-200'}`}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div onClick={() => setActiveView('analyzer')} className="flex items-center space-x-3 cursor-pointer group">
            <div className="relative w-10 h-10 bg-gradient-to-tr from-indigo-600 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <Zap className="text-white w-6 h-6" />
            </div>
            <span className={`text-xl font-bold tracking-tight hidden sm:block ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Skill<span className="gradient-text font-black">Bridge</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center space-x-2">
            {navItems.map((item) => (
              <button 
                key={item.id} 
                onClick={() => setActiveView(item.id as AppView)}
                className={`flex items-center space-x-2 text-sm font-semibold px-4 py-2 rounded-lg transition-all ${
                  activeView === item.id 
                    ? (isDark ? 'bg-white/10 text-white' : 'bg-indigo-50 text-indigo-600') 
                    : (isDark ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-indigo-600')
                }`}
              >
                <item.icon size={16} />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="flex items-center space-x-4">
            <button 
              onClick={toggleTheme}
              className={`p-2 rounded-xl border transition-all ${isDark ? 'border-white/10 bg-white/5 text-yellow-400 hover:bg-white/10' : 'border-slate-200 bg-slate-50 text-indigo-600 hover:bg-slate-100'}`}
            >
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button 
              onClick={() => setActiveView('docs')}
              className={`hidden sm:flex items-center space-x-2 px-5 py-2.5 rounded-full text-sm font-bold shadow-xl transition ${isDark ? 'bg-white text-slate-950 hover:bg-slate-200' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
            >
              <span>Get Started</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-grow relative z-10 w-full max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12">
        {children}
      </main>

      <footer className={`border-t py-12 relative z-10 transition-colors ${isDark ? 'bg-slate-950 border-white/5' : 'bg-white border-slate-200'}`}>
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-12 text-center md:text-left">
          <div className="space-y-4">
            <div className="flex items-center justify-center md:justify-start space-x-2">
              <Zap className="text-indigo-500" size={20} />
              <span className={`text-lg font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>SkillBridge AI</span>
            </div>
            <p className="text-slate-500 text-sm leading-relaxed">
              Industrial-grade competency mapping for the modern workforce.
            </p>
          </div>
          <div className="flex flex-col space-y-3">
            <h4 className={`font-bold text-xs uppercase tracking-widest ${isDark ? 'text-white' : 'text-slate-900'}`}>Platform</h4>
            <button onClick={() => setActiveView('docs')} className="text-slate-500 hover:text-indigo-500 transition text-sm text-left">Documentation</button>
            <button onClick={() => setActiveView('case-studies')} className="text-slate-500 hover:text-indigo-500 transition text-sm text-left">Case Studies</button>
            <button onClick={() => setActiveView('api')} className="text-slate-500 hover:text-indigo-500 transition text-sm text-left">API Reference</button>
          </div>
          <div className="flex flex-col space-y-3">
            <h4 className={`font-bold text-xs uppercase tracking-widest ${isDark ? 'text-white' : 'text-slate-900'}`}>Connect</h4>
            <a href="https://github.com" target="_blank" className="text-slate-500 hover:text-indigo-500 transition text-sm flex items-center justify-center md:justify-start">
              <Github size={16} className="mr-2" /> GitHub
            </a>
            <a href="#" className="text-slate-500 hover:text-indigo-500 transition text-sm flex items-center justify-center md:justify-start">
              <Globe size={16} className="mr-2" /> LinkedIn
            </a>
          </div>
          <div className="flex flex-col items-center md:items-end justify-center">
            <div className={`p-4 rounded-2xl ${isDark ? 'bg-white/5' : 'bg-slate-50'}`}>
              <p className="text-slate-500 text-xs">AI-Powered Skill Analysis</p>
              <p className={`text-sm font-bold mt-1 ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>v2.4.0 Live</p>
            </div>
            <p className="text-slate-600 text-[10px] mt-4">© 2024 SkillBridge. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
