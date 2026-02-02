
import React, { useState, useRef, useEffect } from 'react';
import Layout from './components/Layout';
import SkillVisualizer from './components/SkillVisualizer';
import { Skill, AnalysisResult, AppView, ExternalJob, MarketInsights, Course } from './types';
import { analyzeCareerFit, extractSkillsFromFile, findMarketJobs, getMarketInsights, findCampusCourses } from './services/geminiService';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, ScatterChart, Scatter, ZAxis
} from 'recharts';
import { 
  Upload, Search, Trash2, CheckCircle2, BrainCircuit, 
  Sparkles, Zap, Briefcase, TrendingUp, Users, Activity,
  ExternalLink, MapPin, Building2, Globe2, Compass, RefreshCw, BarChart3, Target, Wallet, GraduationCap, ShieldCheck, Info,
  BookOpen, Clock, ChevronRight, Award, Lightbulb
} from 'lucide-react';

const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f43f5e', '#8b5cf6'];

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>('analyzer');
  const [isDark, setIsDark] = useState(true);
  const [currentSkills, setCurrentSkills] = useState<Skill[]>([]);
  const [jobDescription, setJobDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSearchingJobs, setIsSearchingJobs] = useState(false);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [externalJobs, setExternalJobs] = useState<ExternalJob[]>([]);
  const [marketInsights, setMarketInsights] = useState<MarketInsights | null>(null);
  const [campusCourses, setCampusCourses] = useState<Course[]>([]);
  const [isLoadingCampus, setIsLoadingCampus] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.body.className = isDark ? 'bg-slate-950 text-slate-50 dark' : 'bg-slate-50 text-slate-900 light';
  }, [isDark]);

  const toggleTheme = () => setIsDark(!isDark);

  const triggerProfileIntelligence = async (skillsToUse: Skill[]) => {
    if (skillsToUse.length === 0) return;
    
    setIsSearchingJobs(true);
    findMarketJobs(skillsToUse, jobDescription.split('\n')[0] || "General Role")
      .then(setExternalJobs)
      .catch(console.error)
      .finally(() => setIsSearchingJobs(false));

    setIsGeneratingInsights(true);
    getMarketInsights(skillsToUse)
      .then(setMarketInsights)
      .catch(console.error)
      .finally(() => setIsGeneratingInsights(false));

    setIsLoadingCampus(true);
    findCampusCourses(skillsToUse.map(s => s.name))
      .then(setCampusCourses)
      .catch(console.error)
      .finally(() => setIsLoadingCampus(false));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      setIsLoading(true);
      
      try {
        const reader = new FileReader();
        const base64Promise = new Promise<string>((res) => {
          reader.onload = () => res((reader.result as string).split(',')[1]);
          reader.readAsDataURL(selected);
        });
        
        const base64Data = await base64Promise;
        const extracted = await extractSkillsFromFile({ 
          data: base64Data, 
          mimeType: selected.type 
        });

        if (extracted.length > 0) {
          setCurrentSkills(extracted);
          triggerProfileIntelligence(extracted);
        }
      } catch (err) {
        console.error("Auto extraction failed", err);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleFullAnalysis = async () => {
    if (!jobDescription) return;
    setIsLoading(true);
    setResult(null);
    try {
      let resumeData: any = {};
      if (file) {
        const reader = new FileReader();
        const base64Promise = new Promise<string>((res) => {
          reader.onload = () => res((reader.result as string).split(',')[1]);
          reader.readAsDataURL(file);
        });
        resumeData = { data: await base64Promise, mimeType: file.type };
      } else {
        resumeData = { text: keyword };
      }
      const analysis = await analyzeCareerFit(resumeData, jobDescription, currentSkills);
      setResult(analysis);
      triggerProfileIntelligence(currentSkills);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const AnalyzerView = () => (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
      <div className="lg:col-span-4 space-y-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="space-y-3">
          <h1 className="text-4xl font-extrabold tracking-tight leading-tight">
            Skill <span className="gradient-text">Gap</span> Analysis
          </h1>
          <p className="text-slate-500 text-lg">Decode market demand for students.</p>
        </motion.div>

        <section className={`${isDark ? 'glass' : 'bg-white border-slate-200'} p-8 rounded-[2rem] space-y-6 shadow-xl`}>
          <div className="flex items-center space-x-3 mb-2">
            <BrainCircuit className="text-indigo-500" size={24} />
            <h2 className="text-xl font-bold">Your Profile</h2>
          </div>
          <div 
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${file ? 'border-indigo-500 bg-indigo-500/5' : 'border-slate-300 hover:border-indigo-400'}`}
          >
            <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} />
            <Upload className={file ? 'text-indigo-500' : 'text-slate-400'} size={32} />
            <p className="text-sm font-bold mt-4">{file ? file.name : 'Upload Resume'}</p>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {currentSkills.map((s, i) => (
              <span key={i} className="flex items-center bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 px-3 py-1 rounded-full text-[11px] font-bold uppercase">
                {s.name} <Trash2 size={12} className="ml-2 cursor-pointer hover:text-red-500" onClick={() => setCurrentSkills(currentSkills.filter((_, idx) => idx !== i))} />
              </span>
            ))}
          </div>
        </section>

        <section className={`${isDark ? 'glass' : 'bg-white border-slate-200'} p-8 rounded-[2rem] space-y-6 shadow-xl`}>
          <div className="flex items-center space-x-3 mb-2">
            <Briefcase className="text-purple-500" size={24} />
            <h2 className="text-xl font-bold">Dream Role</h2>
          </div>
          <textarea 
            value={jobDescription} onChange={e => setJobDescription(e.target.value)}
            className={`${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'} w-full h-40 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-purple-500 outline-none resize-none`}
            placeholder="Paste role requirements here..."
          />
          <button 
            disabled={isLoading || !jobDescription} onClick={handleFullAnalysis}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black text-lg shadow-xl hover:shadow-indigo-500/20 transition-all disabled:opacity-50"
          >
            {isLoading ? 'ANALYZING...' : 'RUN GAP MAP'}
          </button>
        </section>
      </div>

      <div className="lg:col-span-8 space-y-8">
        {!result && !isLoading && (
          <div className="flex flex-col items-center justify-center py-40 text-center border-2 border-dashed rounded-[3rem] border-slate-300/20">
            <Search className="text-slate-400 mb-6" size={48} />
            <h3 className="text-2xl font-bold text-slate-400 uppercase tracking-widest">Ready for analysis</h3>
          </div>
        )}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-40 text-center glass rounded-[3rem]">
            <div className="w-16 h-16 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin"></div>
            <h3 className="text-2xl font-bold mt-8">Gemini is mapping your career...</h3>
          </div>
        )}
        {result && !isLoading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 pb-12">
            <div className={`${isDark ? 'glass' : 'bg-white border-slate-200'} p-8 md:p-12 rounded-[3rem] shadow-2xl`}>
              <div className="flex flex-col md:flex-row gap-10 items-center">
                <div className="relative flex-shrink-0">
                   <div className="w-32 h-32 rounded-full border-4 border-indigo-500/20 flex items-center justify-center">
                      <span className="text-3xl font-black text-indigo-500">{result.matchPercentage}%</span>
                   </div>
                </div>
                <div className="space-y-4 text-center md:text-left">
                  <h2 className="text-3xl font-black">{result.decision.replace(/_/g, ' ')}</h2>
                  <p className="text-slate-400 italic">"{result.decisionReasoning}"</p>
                </div>
              </div>
            </div>

            <SkillVisualizer data={result.gapData} isDark={isDark} />

            {/* ROADMAP SECTION */}
            <div className="space-y-6">
              <h3 className="text-2xl font-black flex items-center gap-3">
                <Target className="text-rose-500" />
                Student Learning Roadmap
              </h3>
              <div className="grid grid-cols-1 gap-4">
                {result.roadmap?.map((step, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className={`${isDark ? 'glass-dark' : 'bg-white border-slate-200'} p-6 rounded-3xl border flex gap-6 items-start`}
                  >
                    <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-500 font-black shrink-0">
                      {i + 1}
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                         <h4 className="text-lg font-bold">{step.title}</h4>
                         <span className="text-[10px] bg-slate-500/10 px-2 py-0.5 rounded-full font-black uppercase">{step.duration}</span>
                      </div>
                      <p className="text-sm text-slate-500">{step.description}</p>
                      <div className="flex flex-wrap gap-2 mt-3">
                        {step.resources.map((res, j) => (
                          <a key={j} href={res.url} target="_blank" className="flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 rounded-lg text-[11px] font-bold text-indigo-500 hover:bg-indigo-500 hover:text-white transition-all">
                             {res.type === 'Course' ? <Award size={12} /> : <BookOpen size={12} />}
                             {res.title}
                          </a>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );

  const CampusView = () => (
    <div className="max-w-6xl mx-auto space-y-12 pb-20">
      <div className="text-center space-y-4">
        <h2 className="text-5xl font-black tracking-tight">Campus <span className="gradient-text">Bridge</span></h2>
        <p className={`text-xl max-w-2xl mx-auto ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          Direct paths to academic and certification excellence based on your specific skill gaps.
        </p>
      </div>

      {isLoadingCampus ? (
        <div className="flex flex-col items-center justify-center py-20">
           <RefreshCw className="w-12 h-12 text-indigo-500 animate-spin mb-4" />
           <p className="text-slate-500 font-bold">Scouring top learning platforms...</p>
        </div>
      ) : campusCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           {campusCourses.map((course, idx) => (
             <motion.div 
               key={idx}
               whileHover={{ y: -10 }}
               className={`${isDark ? 'glass' : 'bg-white border-slate-200'} p-8 rounded-[2.5rem] border flex flex-col justify-between shadow-xl`}
             >
               <div>
                  <div className="flex justify-between items-start mb-6">
                    <div className="w-12 h-12 bg-purple-500/10 rounded-2xl flex items-center justify-center text-purple-500">
                      <GraduationCap size={24} />
                    </div>
                    <span className="text-[10px] font-black uppercase bg-emerald-500/10 text-emerald-500 px-2 py-1 rounded-lg">
                      {course.difficulty}
                    </span>
                  </div>
                  <h4 className="text-xl font-black mb-2 leading-tight">{course.title}</h4>
                  <p className="text-slate-500 text-sm font-bold mb-4">{course.provider}</p>
                  <div className="flex items-center gap-4 text-[10px] font-black text-slate-400 uppercase mb-6">
                     <span className="flex items-center gap-1"><Clock size={12} /> {course.duration}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 mb-8">
                     {course.tags.map(tag => (
                       <span key={tag} className="px-2 py-0.5 bg-slate-500/5 border border-slate-500/10 rounded text-[9px] font-bold text-slate-500">#{tag}</span>
                     ))}
                  </div>
               </div>
               <a href={course.link} target="_blank" className="w-full py-4 bg-indigo-500 text-white rounded-xl font-black text-sm flex items-center justify-center gap-2 hover:bg-indigo-600 transition-all">
                 ENROLL NOW <ExternalLink size={14} />
               </a>
             </motion.div>
           ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-500/20 rounded-[3rem]">
           <BookOpen size={64} className="text-slate-700 mb-4" />
           <p className="text-slate-500 max-w-sm text-center">Analyze your profile first to get personalized learning recommendations here.</p>
        </div>
      )}
    </div>
  );

  const InsightsView = () => (
    <div className="space-y-12 animate-in fade-in duration-700 max-w-7xl mx-auto pb-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-4">
          <h2 className="text-5xl font-black tracking-tight">Market <span className="gradient-text">Signals</span></h2>
          <p className={`text-xl max-w-2xl ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            Granular analysis of your profile's structural integrity and market impact.
          </p>
        </div>
      </div>

      {result && marketInsights && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-500 mb-4 px-2">Core Quality Metrics</h3>
            {result.resumeMetrics.map((metric, i) => (
              <div key={i} className={`${isDark ? 'glass' : 'bg-white border-slate-200'} p-6 rounded-3xl border shadow-lg`}>
                <div className="flex justify-between items-center mb-4">
                  <span className="font-bold text-sm">{metric.label}</span>
                  <span className={`text-xl font-black ${metric.score > 80 ? 'text-indigo-500' : 'text-slate-400'}`}>{metric.score}</span>
                </div>
                <div className="w-full bg-slate-800/20 h-2 rounded-full overflow-hidden">
                   <div className="h-full bg-indigo-500" style={{ width: `${metric.score}%` }} />
                </div>
                <p className="text-[11px] text-slate-500 mt-3 leading-relaxed italic">"{metric.feedback}"</p>
              </div>
            ))}
          </div>

          <div className="lg:col-span-8 space-y-8">
            <div className={`${isDark ? 'glass' : 'bg-white border-slate-200'} p-8 rounded-[3rem] shadow-2xl`}>
               <h3 className="text-xl font-black flex items-center gap-2 mb-8">
                 <Activity className="text-indigo-500" /> Market Position Matrix
               </h3>
               <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"} />
                      <XAxis type="number" dataKey="demand" name="Market Demand" unit="%" stroke={isDark ? "#475569" : "#64748b"} />
                      <YAxis type="number" dataKey="scarcity" name="Skill Scarcity" unit="%" stroke={isDark ? "#475569" : "#64748b"} />
                      <ZAxis type="number" range={[100, 1000]} />
                      <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                      <Scatter name="Skills" data={marketInsights.skillDemand} fill="#6366f1" />
                    </ScatterChart>
                  </ResponsiveContainer>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderView = () => {
    switch(activeView) {
      case 'analyzer': return <AnalyzerView />;
      case 'jobs': return (
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center">
            <h2 className="text-5xl font-black">Market <span className="gradient-text">Matches</span></h2>
            <p className="text-slate-500 mt-4">Live opportunities calibrated to your current skillset.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {externalJobs.map((job, idx) => (
              <div key={idx} className={`${isDark ? 'glass' : 'bg-white border-slate-200'} p-8 rounded-[2.5rem] border shadow-lg`}>
                <h4 className="text-2xl font-black mb-2">{job.title}</h4>
                <p className="text-indigo-500 font-bold mb-4">{job.company}</p>
                <p className="text-slate-500 text-sm mb-6 flex items-center gap-2"><MapPin size={16} /> {job.location}</p>
                <a href={job.url} target="_blank" className="inline-flex items-center gap-2 text-indigo-500 font-black hover:underline">
                  VIEW POSTING <ExternalLink size={16} />
                </a>
              </div>
            ))}
          </div>
        </div>
      );
      case 'campus': return <CampusView />;
      case 'insights': return <InsightsView />;
      default: return <AnalyzerView />;
    }
  };

  return (
    <Layout activeView={activeView} setActiveView={setActiveView} isDark={isDark} toggleTheme={toggleTheme}>
      <AnimatePresence mode="wait">
        <motion.div key={activeView} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
          {renderView()}
        </motion.div>
      </AnimatePresence>
    </Layout>
  );
};

export default App;
