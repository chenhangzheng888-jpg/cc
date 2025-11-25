import React, { useState, useRef } from 'react';
import { Button } from './Button';
import { NewQuestionInput, MediaAttachment } from '../types';
import { analyzeQuestionContent } from '../services/geminiService';
import { Image, Video, X, Paperclip } from 'lucide-react';

interface QuestionFormProps {
  onSubmit: (data: NewQuestionInput, analysis: { tags: string[], summary: string }) => void;
}

export const QuestionForm: React.FC<QuestionFormProps> = ({ onSubmit }) => {
  const [studentName, setStudentName] = useState('');
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [media, setMedia] = useState<MediaAttachment | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Simple validation
    if (file.size > 5 * 1024 * 1024) {
      alert("文件过大，请上传小于 5MB 的文件 / File too large (max 5MB)");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const fileType = file.type.startsWith('video/') ? 'video' : 'image';
      setMedia({
        type: fileType,
        url: reader.result as string
      });
    };
    reader.readAsDataURL(file);
  };

  const removeMedia = () => {
    setMedia(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !subject.trim()) return;

    setIsSubmitting(true);
    
    // Use AI to analyze before submission
    const analysis = await analyzeQuestionContent(subject, content);

    onSubmit(
      { studentName: studentName || '匿名学员', subject, content, media },
      { tags: analysis.tags, summary: analysis.summary }
    );
    
    setStudentName('');
    setSubject('');
    setContent('');
    setMedia(undefined);
    if (fileInputRef.current) fileInputRef.current.value = '';
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-pcb-panel p-6 rounded-lg border border-slate-700 mb-8 shadow-xl">
      <h3 className="text-xl font-bold text-pcb-text mb-4 flex items-center">
        <span className="w-2 h-6 bg-pcb-trace mr-3 rounded-sm"></span>
        学员提问 / Student Question
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-pcb-muted mb-1">微信名 / WeChat Name</label>
          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-pcb-text focus:border-pcb-trace focus:ring-1 focus:ring-pcb-trace outline-none"
            placeholder="请输入您的微信名"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-pcb-muted mb-1">主题 / Subject</label>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-pcb-text focus:border-pcb-trace focus:ring-1 focus:ring-pcb-trace outline-none"
            placeholder="例如：差分走线阻抗匹配"
          />
        </div>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-pcb-muted mb-1">问题详情 / Details</label>
        <textarea
          required
          rows={4}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full bg-slate-900 border border-slate-600 rounded-md px-3 py-2 text-pcb-text focus:border-pcb-trace focus:ring-1 focus:ring-pcb-trace outline-none resize-none"
          placeholder="请详细描述您在PCB设计中遇到的问题..."
        />
        
        {/* Media Preview Area */}
        {media && (
          <div className="mt-3 relative inline-block">
            <button 
              type="button"
              onClick={removeMedia}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow-md z-10"
            >
              <X size={14} />
            </button>
            {media.type === 'image' ? (
              <img src={media.url} alt="Preview" className="h-32 w-auto rounded border border-slate-600 object-cover" />
            ) : (
              <video src={media.url} className="h-32 w-auto rounded border border-slate-600 bg-black" controls />
            )}
            <div className="text-xs text-slate-400 mt-1 flex items-center">
              {media.type === 'image' ? <Image size={12} className="mr-1"/> : <Video size={12} className="mr-1"/>}
              已添加附件 / Attached
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-between items-center pt-2 border-t border-slate-800">
        <div className="flex items-center">
          <input 
            type="file" 
            ref={fileInputRef}
            accept="image/*,video/*"
            onChange={handleFileChange}
            className="hidden" 
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center text-sm text-pcb-accent hover:text-cyan-300 transition-colors px-3 py-2 rounded hover:bg-slate-800"
          >
            <Paperclip size={16} className="mr-2" />
            上传图片/视频 (Upload Media)
          </button>
        </div>
        
        <Button type="submit" isLoading={isSubmitting} variant="primary">
          提交问题 / Submit
        </Button>
      </div>
    </form>
  );
};