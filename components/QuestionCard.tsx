import React, { useState } from 'react';
import { Question, Reply } from '../types';
import { Badge } from './Badge';
import { Button } from './Button';
import { generateDraftReply } from '../services/geminiService';
import { 
  MessageSquare, 
  User, 
  CheckCircle, 
  Cpu, 
  Sparkles, 
  ChevronDown, 
  ChevronUp,
  GraduationCap
} from 'lucide-react';

interface QuestionCardProps {
  question: Question;
  isInstructor: boolean;
  onReply: (questionId: string, replyContent: string, role: 'instructor' | 'student') => void;
  onResolve: (questionId: string) => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({ 
  question, 
  isInstructor, 
  onReply,
  onResolve
}) => {
  const [replyText, setReplyText] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  const handleAiDraft = async () => {
    setIsGeneratingAi(true);
    const draft = await generateDraftReply(question);
    setReplyText(draft);
    setIsGeneratingAi(false);
  };

  const handleSubmitReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    
    // If instructor, assume instructor role. If student view (and responding to self/others), student role.
    const role = isInstructor ? 'instructor' : 'student';
    onReply(question.id, replyText, role);
    setReplyText('');
  };

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleString('zh-CN', { 
      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
    });
  };

  return (
    <div className={`bg-pcb-panel rounded-lg border ${question.isResolved ? 'border-emerald-900/50' : 'border-slate-700'} mb-6 overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-slate-600`}>
      {/* Header */}
      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-center space-x-2">
            <span className="bg-slate-800 p-1.5 rounded-full">
              <User size={16} className="text-pcb-accent" />
            </span>
            <span className="font-semibold text-pcb-text">{question.studentName}</span>
            <span className="text-xs text-pcb-muted">{formatDate(question.timestamp)}</span>
          </div>
          {question.isResolved && (
            <div className="flex items-center text-emerald-500 text-sm font-medium">
              <CheckCircle size={16} className="mr-1" /> 已解决
            </div>
          )}
        </div>

        <h4 className="text-lg font-bold text-white mb-2 flex items-center">
          {question.subject}
        </h4>
        
        <p className="text-slate-300 mb-4 whitespace-pre-wrap">{question.content}</p>

        {/* Media Attachment Display */}
        {question.media && (
          <div className="mb-4">
            {question.media.type === 'image' ? (
              <img 
                src={question.media.url} 
                alt="Question Attachment" 
                className="max-h-64 rounded-lg border border-slate-700 hover:opacity-95 transition-opacity cursor-pointer" 
                onClick={() => window.open(question.media!.url, '_blank')}
              />
            ) : (
              <video 
                src={question.media.url} 
                controls 
                className="max-h-64 rounded-lg border border-slate-700 bg-black w-full md:w-auto"
              />
            )}
          </div>
        )}

        {/* Tags & AI Summary */}
        <div className="flex flex-wrap gap-2 items-center mb-4">
          {question.tags.map((tag, idx) => (
            <Badge key={idx} color="green">{tag}</Badge>
          ))}
          {question.aiSummary && (
            <div className="flex items-center text-xs text-slate-400 bg-slate-800/50 px-2 py-1 rounded border border-slate-700/50">
              <Sparkles size={12} className="mr-1 text-yellow-500" />
              <span className="italic">AI 分析: {question.aiSummary}</span>
            </div>
          )}
        </div>

        {/* Action Bar */}
        <div className="flex justify-between items-center border-t border-slate-700/50 pt-3">
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center text-sm text-pcb-muted hover:text-pcb-accent transition-colors"
          >
            <MessageSquare size={16} className="mr-1" />
            {question.replies.length} 条回复
            {isExpanded ? <ChevronUp size={16} className="ml-1" /> : <ChevronDown size={16} className="ml-1" />}
          </button>

          {isInstructor && !question.isResolved && (
            <button 
              onClick={() => onResolve(question.id)}
              className="text-xs text-emerald-500 hover:text-emerald-400 border border-emerald-900/30 hover:bg-emerald-900/20 px-3 py-1 rounded transition-colors"
            >
              标记为已解决
            </button>
          )}
        </div>
      </div>

      {/* Replies Section (Expandable) */}
      {isExpanded && (
        <div className="bg-slate-900/50 border-t border-slate-700 p-5">
          {/* Existing Replies */}
          <div className="space-y-4 mb-6">
            {question.replies.length === 0 ? (
              <p className="text-center text-slate-500 text-sm py-2">暂无回复 / No replies yet</p>
            ) : (
              question.replies.map((reply) => (
                <div 
                  key={reply.id} 
                  className={`relative pl-4 border-l-2 ${reply.role === 'instructor' ? 'border-pcb-trace' : 'border-slate-600'}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={`text-sm font-bold ${reply.role === 'instructor' ? 'text-pcb-trace flex items-center' : 'text-slate-400'}`}>
                      {reply.role === 'instructor' && <GraduationCap size={14} className="mr-1" />}
                      {reply.authorName}
                      {reply.role === 'instructor' && <span className="ml-2 text-[10px] bg-pcb-trace text-slate-900 px-1 rounded">讲师</span>}
                    </span>
                    <span className="text-xs text-slate-600">{formatDate(reply.timestamp)}</span>
                  </div>
                  <div className="text-slate-300 text-sm whitespace-pre-wrap">{reply.content}</div>
                </div>
              ))
            )}
          </div>

          {/* Reply Input */}
          <form onSubmit={handleSubmitReply} className="mt-4">
            <div className="relative">
              <textarea
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                className="w-full bg-slate-800 border border-slate-600 rounded-md px-3 py-2 text-pcb-text focus:border-pcb-trace focus:ring-1 focus:ring-pcb-trace outline-none text-sm"
                placeholder={isInstructor ? "作为讲师回复..." : "发表评论..."}
                rows={3}
              />
              
              {isInstructor && (
                <button
                  type="button"
                  onClick={handleAiDraft}
                  disabled={isGeneratingAi}
                  className="absolute bottom-2 right-2 text-xs flex items-center text-cyan-400 hover:text-cyan-300 bg-cyan-900/20 px-2 py-1 rounded transition-colors disabled:opacity-50"
                >
                  <Sparkles size={12} className="mr-1" />
                  {isGeneratingAi ? 'AI 生成中...' : 'AI 辅助生成草稿'}
                </button>
              )}
            </div>
            
            <div className="flex justify-end mt-2">
              <Button type="submit" variant="primary" className="text-xs px-3 py-1.5 h-8">
                回复 / Reply
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};