import React, { useState, useEffect } from 'react';
import { Cpu, Users, Layers, ShieldCheck, Share2, Search } from 'lucide-react';
import { QuestionForm } from './components/QuestionForm';
import { QuestionCard } from './components/QuestionCard';
import { Question, NewQuestionInput } from './types';

// Mock initial data
const INITIAL_QUESTIONS: Question[] = [
  {
    id: 'q1',
    studentName: 'Fly_Dragon_88',
    subject: 'DDR3 拓扑结构选择',
    content: '老师，在做DDR3设计时，什么时候应该选择Fly-by拓扑，什么时候选择T型拓扑？我看很多资料说法不一，特别是4片DDR颗粒的时候。',
    timestamp: Date.now() - 10000000,
    tags: ['High Speed', 'DDR3', 'Topology'],
    aiSummary: 'DDR3 routing topology query (Fly-by vs T-branch).',
    isResolved: true,
    replies: [
      {
        id: 'r1',
        authorName: '讲师 Li',
        role: 'instructor',
        content: '你好，这是一个很好的问题。\n\n一般来说，DDR3及更高版本（DDR4/5）推荐使用Fly-by拓扑，主要是为了改善信号质量并支持更高的频率。T型拓扑主要用于DDR2或低频DDR3。\n\nFly-by的优势在于减少了分支的反射，但需要配合Write Leveling技术来调整时序。对于4片颗粒，Fly-by是首选。',
        timestamp: Date.now() - 9000000,
      }
    ]
  },
  {
    id: 'q2',
    studentName: 'PCB_Newbie',
    subject: '4层板电源平面分割',
    content: '在4层板设计中，由于层数限制，我能不能在第二层既走线又做电源平面分割？这样会不会对参考平面造成很大的影响？',
    timestamp: Date.now() - 3600000,
    tags: ['Stackup', 'Power Plane', 'Signal Integrity'],
    aiSummary: 'Mixed signal/power plane on 4-layer stackup risks.',
    isResolved: false,
    replies: []
  }
];

const PcbBackground = () => (
  <div className="fixed inset-0 z-[-1] bg-slate-950 pointer-events-none overflow-hidden">
    {/* Abstract PCB Traces Pattern */}
    <svg className="absolute w-full h-full opacity-10" width="100%" height="100%">
      <defs>
        <pattern id="pcb-traces" x="0" y="0" width="200" height="200" patternUnits="userSpaceOnUse">
          {/* Trace Style 1 */}
          <path d="M 20 0 L 20 40 L 50 70 L 120 70" fill="none" stroke="#10b981" strokeWidth="1.5" />
          <circle cx="120" cy="70" r="3" fill="#10b981" />
          
          {/* Trace Style 2 */}
          <path d="M 180 200 L 180 150 L 150 120 L 80 120" fill="none" stroke="#10b981" strokeWidth="1.5" />
          <circle cx="80" cy="120" r="3" fill="#10b981" />
          
          {/* Trace Style 3 (Bus) */}
          <path d="M 0 50 L 30 50 L 50 30 L 50 0" fill="none" stroke="#06b6d4" strokeWidth="1" />
          <path d="M 0 60 L 35 60 L 60 35 L 60 0" fill="none" stroke="#06b6d4" strokeWidth="1" />
          
          {/* Random Vias */}
          <circle cx="40" cy="90" r="2" fill="#334155" />
          <circle cx="150" cy="40" r="2" fill="#334155" />
          <circle cx="100" cy="180" r="2" fill="#334155" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#pcb-traces)" />
    </svg>
    
    {/* Dark overlay to ensure text readability */}
    <div className="absolute inset-0 bg-gradient-to-b from-slate-900/90 via-slate-900/85 to-slate-900/95"></div>
  </div>
);

export default function App() {
  const [questions, setQuestions] = useState<Question[]>(INITIAL_QUESTIONS);
  const [isInstructorMode, setIsInstructorMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Helper to scroll to top only on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleNewQuestion = (data: NewQuestionInput, analysis: { tags: string[], summary: string }) => {
    const newQuestion: Question = {
      id: `q-${Date.now()}`,
      studentName: data.studentName,
      subject: data.subject,
      content: data.content,
      timestamp: Date.now(),
      tags: analysis.tags,
      aiSummary: analysis.summary,
      replies: [],
      isResolved: false,
      media: data.media,
    };
    setQuestions([newQuestion, ...questions]);
  };

  const handleReply = (questionId: string, replyContent: string, role: 'instructor' | 'student') => {
    setQuestions(prev => prev.map(q => {
      if (q.id === questionId) {
        return {
          ...q,
          replies: [
            ...q.replies,
            {
              id: `r-${Date.now()}`,
              authorName: role === 'instructor' ? '讲师 Li' : '匿名同学',
              role,
              content: replyContent,
              timestamp: Date.now()
            }
          ]
        };
      }
      return q;
    }));
  };

  const handleResolve = (questionId: string) => {
    setQuestions(prev => prev.map(q => 
      q.id === questionId ? { ...q, isResolved: true } : q
    ));
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href)
      .then(() => {
        alert("班级链接已复制到剪贴板！\n请直接粘贴发送给您的学员。\n\nLink copied to clipboard!");
      })
      .catch(() => {
        alert("复制失败，请手动复制浏览器地址栏链接。");
      });
  };

  // Filter questions based on search query
  const filteredQuestions = questions.filter(q => {
    const query = searchQuery.toLowerCase();
    return (
      q.subject.toLowerCase().includes(query) ||
      q.content.toLowerCase().includes(query) ||
      q.tags.some(tag => tag.toLowerCase().includes(query)) ||
      q.studentName.toLowerCase().includes(query)
    );
  });

  return (
    <div className="min-h-screen text-slate-200 font-sans selection:bg-emerald-500/30 relative">
      <PcbBackground />
      
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-lg shadow-lg shadow-emerald-500/20">
                <Cpu className="text-white h-6 w-6" />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
                PCB Master Class
              </span>
            </div>
            
            <div className="flex items-center space-x-4">
               {/* Share Button */}
               <button 
                 onClick={handleShare}
                 className="flex items-center space-x-1 px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-emerald-400 hover:bg-slate-700 hover:text-emerald-300 transition-all text-sm font-medium mr-2"
                 title="复制链接分享给学员"
               >
                 <Share2 size={14} />
                 <span className="hidden sm:inline">邀请学员</span>
               </button>

               {/* Mode Toggle Switch */}
               <div className="flex items-center space-x-2 bg-slate-800 p-1 rounded-full border border-slate-700">
                <button
                  onClick={() => setIsInstructorMode(false)}
                  className={`px-3 py-1 text-xs rounded-full transition-all ${!isInstructorMode ? 'bg-slate-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  <span className="flex items-center gap-1"><Users size={12}/> 学员视图</span>
                </button>
                <button
                  onClick={() => setIsInstructorMode(true)}
                  className={`px-3 py-1 text-xs rounded-full transition-all ${isInstructorMode ? 'bg-pcb-trace text-slate-900 shadow font-bold' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  <span className="flex items-center gap-1"><ShieldCheck size={12}/> 讲师模式</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative pt-10 pb-8 border-b border-slate-800/50">
        <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
          <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-4 tracking-tight drop-shadow-md">
            互动答疑中心 <span className="text-emerald-500">Q&A</span>
          </h1>
          <p className="text-slate-300 max-w-2xl mx-auto text-lg drop-shadow">
            专业PCB设计课程配套答疑平台。
            {isInstructorMode 
              ? <span className="text-emerald-400 block mt-2">欢迎回来，讲师。这里有 {questions.filter(q => !q.isResolved).length} 个未解决问题等待处理。</span>
              : "遇到设计难题？在此提问，讲师将在24小时内回复。AI助手也会尝试为您预先分析问题。"
            }
          </p>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        
        {/* Student View: Show Question Form */}
        {!isInstructorMode && (
           <QuestionForm onSubmit={handleNewQuestion} />
        )}

        {/* Search Bar */}
        <div className="relative mb-6 group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-slate-500 group-focus-within:text-emerald-500 transition-colors" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-3 border border-slate-700/80 rounded-lg leading-5 bg-slate-800/80 backdrop-blur-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:bg-slate-900 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 sm:text-sm transition-all shadow-lg"
            placeholder="搜索历史问题关键词（如：阻抗、层叠、DDR）/ Search questions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Filter Tabs (Visual Only for MVP) */}
        <div className="flex items-center space-x-6 mb-6 border-b border-slate-800/50 pb-2 overflow-x-auto">
          <button className="text-emerald-400 border-b-2 border-emerald-400 pb-2 font-medium whitespace-nowrap drop-shadow-sm">
            全部问题 ({filteredQuestions.length})
          </button>
          <button className="text-slate-400 hover:text-slate-200 pb-2 font-medium whitespace-nowrap">
            未解决 ({filteredQuestions.filter(q => !q.isResolved).length})
          </button>
          <button className="text-slate-400 hover:text-slate-200 pb-2 font-medium whitespace-nowrap">
            高频信号
          </button>
          <button className="text-slate-400 hover:text-slate-200 pb-2 font-medium whitespace-nowrap">
            电源完整性
          </button>
        </div>

        {/* Question List */}
        <div className="space-y-6">
          {filteredQuestions.length === 0 ? (
            <div className="text-center py-20 bg-pcb-panel/80 backdrop-blur-md rounded-lg border border-dashed border-slate-700">
              {searchQuery ? (
                <>
                  <Search className="mx-auto h-12 w-12 text-slate-600 mb-4" />
                  <p className="text-slate-500">未找到与 "{searchQuery}" 相关的问题。</p>
                </>
              ) : (
                <>
                  <Layers className="mx-auto h-12 w-12 text-slate-600 mb-4" />
                  <p className="text-slate-500">暂时没有问题，来做第一个提问者吧！</p>
                </>
              )}
            </div>
          ) : (
            filteredQuestions.map((q) => (
              <QuestionCard 
                key={q.id}
                question={q}
                isInstructor={isInstructorMode}
                onReply={handleReply}
                onResolve={handleResolve}
              />
            ))
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/50 bg-slate-900/80 backdrop-blur-md py-8 mt-12">
        <div className="max-w-5xl mx-auto px-4 text-center text-slate-500 text-sm">
          <p>© 2024 PCB Master Class. All rights reserved.</p>
          <p className="mt-2">Powered by React & Gemini AI</p>
        </div>
      </footer>
    </div>
  );
}