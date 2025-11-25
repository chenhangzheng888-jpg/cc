export interface Reply {
  id: string;
  authorName: string;
  role: 'instructor' | 'student' | 'ai';
  content: string;
  timestamp: number;
}

export interface MediaAttachment {
  type: 'image' | 'video';
  url: string; // Base64 string for this demo
}

export interface Question {
  id: string;
  studentName: string;
  subject: string;
  content: string;
  timestamp: number;
  tags: string[];
  replies: Reply[];
  aiSummary?: string; // Short AI analysis of the difficulty or topic
  isResolved: boolean;
  media?: MediaAttachment;
}

export interface NewQuestionInput {
  studentName: string;
  subject: string;
  content: string;
  media?: MediaAttachment;
}