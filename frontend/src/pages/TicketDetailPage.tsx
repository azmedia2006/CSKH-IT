import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import { ticketApi } from '../services/ticketApi';
import { authApi } from '../services/authApi';
import { 
  ArrowLeft, Sparkles, MessageSquare, Clock, Send, Bot, 
  Check, Info, Tag, CheckCircle2, Edit3, X, SlidersHorizontal, Layers,
  AlertCircle, RotateCcw, Star, Quote, Lock, Globe, User as UserIcon,
  ShieldCheck, Calendar, ChevronRight, HelpCircle
} from 'lucide-react';
import { MarkdownView } from '../components/MarkdownView';

interface CommentItem {
  id: string;
  ticket_id: string;
  user_id: string;
  user_name?: string;
  user_role?: string;
  content: string;
  is_internal: boolean;
  is_ai_generated: boolean;
  edited_by_agent: boolean;
  created_at: string;
}

export const TicketDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [replyText, setReplyText] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [replyingTo, setReplyingTo] = useState<{
    id: string;
    author: string;
    text: string;
  } | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [avatarVersion, setAvatarVersion] = useState(0);
  const replyTextareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Helper parser for replying/quoting specific comments
  const parseCommentContent = (rawContent: string) => {
    const match = rawContent.match(/^> \[Re: @([^\]]+)\]: (.*?)\n\n([\s\S]*)$/);
    if (match) {
      return {
        replyAuthor: match[1],
        replySnippet: match[2],
        cleanContent: match[3]
      };
    }
    return {
      replyAuthor: null,
      replySnippet: null,
      cleanContent: rawContent
    };
  };

  // Support rating state
  const [commentRatings, setCommentRatings] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('ticket_comment_ratings');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const handleRateComment = (commentId: string, rating: number) => {
    const next = { ...commentRatings, [commentId]: rating };
    setCommentRatings(next);
    localStorage.setItem('ticket_comment_ratings', JSON.stringify(next));
    setSuccessNotice(`⭐ Đã ghi nhận đánh giá ${rating} sao cho phản hồi của Kỹ thuật viên!`);
    setTimeout(() => setSuccessNotice(null), 3500);
  };

  const formatTicketDate = (dateStr?: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const pad = (n: number) => n.toString().padStart(2, '0');
    const day = pad(d.getDate());
    const month = pad(d.getMonth() + 1);
    const year = d.getFullYear();
    const hours = pad(d.getHours());
    const minutes = pad(d.getMinutes());
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  // Manual Edit State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editCategory, setEditCategory] = useState('');
  const [editPriority, setEditPriority] = useState('');
  const [editStatus, setEditStatus] = useState('');

  useEffect(() => {
    const handleAvatarChange = () => setAvatarVersion(v => v + 1);
    window.addEventListener('avatarChanged', handleAvatarChange);
    window.addEventListener('storage', handleAvatarChange);
    return () => {
      window.removeEventListener('avatarChanged', handleAvatarChange);
      window.removeEventListener('storage', handleAvatarChange);
    };
  }, []);

  const { data: currentUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: authApi.getCurrentUser,
  });

  const { data: ticket, isLoading: isTicketLoading } = useQuery({
    queryKey: ['ticket', id],
    queryFn: () => ticketApi.getTicket(id!),
    enabled: !!id,
    refetchInterval: 4000
  });

  const { data: comments = [] } = useQuery<CommentItem[]>({
    queryKey: ['comments', id],
    queryFn: () => ticketApi.getComments(id!),
    enabled: !!id,
    refetchInterval: 3000
  });

  // 1. Send Reply Mutation
  const addCommentMutation = useMutation({
    mutationFn: ({ content, isInternal }: { content: string; isInternal: boolean }) => 
      ticketApi.addComment(id!, content, isInternal),
    onSuccess: () => {
      setReplyText('');
      setReplyingTo(null);
      setErrorNotice(null);
      setSuccessNotice(isInternalNote ? 'Đã lưu ghi chú nội bộ thành công!' : 'Đã gửi phản hồi thành công!');
      queryClient.invalidateQueries({ queryKey: ['comments', id] });
      queryClient.invalidateQueries({ queryKey: ['ticket', id] });
      setTimeout(() => setSuccessNotice(null), 3500);
      setTimeout(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    },
    onError: (err: any) => {
      setErrorNotice(err.response?.data?.detail || 'Lỗi khi gửi phản hồi.');
      setTimeout(() => setErrorNotice(null), 4000);
    }
  });

  // 2. AI Copilot Suggestion Mutation
  const suggestMutation = useMutation({
    mutationFn: () => {
      const allContext = `Tiêu đề: ${ticket?.title || ''}\nMô tả: ${ticket?.description || ''}\nLịch sử trao đổi:\n` + 
        comments.map(c => `${c.user_name || 'Người dùng'}: ${c.content}`).join('\n');
      return ticketApi.suggestReply(id!, allContext);
    },
    onSuccess: (data: any) => {
      const reply = data?.suggested_reply || data?.draft_reply || '';
      if (reply) {
        setReplyText(reply);
        setIsInternalNote(false);
        setSuccessNotice('✨ AI Copilot đã gợi ý câu trả lời nháp! Bạn có thể chỉnh sửa trước khi gửi.');
        setTimeout(() => setSuccessNotice(null), 4000);
        setTimeout(() => replyTextareaRef.current?.focus(), 100);
      }
    },
    onError: (err: any) => {
      console.error('Suggest error:', err);
      alert('Lỗi gợi ý AI: ' + (err.response?.data?.detail || err.message));
    }
  });

  // 3. AI Summarize History Mutation
  const summarizeMutation = useMutation({
    mutationFn: () => {
      const commentTexts = [
        `Mô tả ban đầu: ${ticket?.description || ''}`,
        ...comments.map(c => `${c.user_name || 'User'}: ${c.content}`)
      ];
      return ticketApi.summarizeHistory(id!, commentTexts);
    },
    onError: (err: any) => {
      console.error('Summarize error:', err);
      alert('Lỗi tóm tắt AI: ' + (err.response?.data?.detail || err.message));
    }
  });

  // 4. AI Triage / Classify Mutation
  const classifyMutation = useMutation({
    mutationFn: () => ticketApi.classifyTicket(id!, ticket?.description || ''),
  });

  // 5. Update Ticket Status / Priority / Category Mutation
  const updateTicketMutation = useMutation({
    mutationFn: (data: any) => ticketApi.updateTicket(id!, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['ticket', id] });
      if (variables.status === 'RESOLVED' || variables.status === 'CLOSED') {
        setSuccessNotice('Đã đóng ticket thành công!');
      } else if (variables.status === 'PROCESSING') {
        setSuccessNotice('Đã mở lại ticket thành công!');
      } else {
        setSuccessNotice('Đã cập nhật thông tin ticket thành công!');
      }
      setTimeout(() => setSuccessNotice(null), 3500);
    },
    onError: (err: any) => {
      setErrorNotice(err.response?.data?.detail || 'Lỗi khi cập nhật ticket.');
      setTimeout(() => setErrorNotice(null), 4000);
    }
  });

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || addCommentMutation.isPending) return;

    let finalContent = replyText.trim();
    if (replyingTo) {
      const cleanSnippet = replyingTo.text
        .replace(/\n/g, ' ')
        .replace(/^> \[Re:.*?\]:.*?\.\.\.\s*/, '')
        .slice(0, 75);
      finalContent = `> [Re: @${replyingTo.author}]: ${cleanSnippet}...\n\n${finalContent}`;
    }

    addCommentMutation.mutate({
      content: finalContent,
      isInternal: isInternalNote
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSendReply(e);
    }
  };

  const handleApplyAiClassification = () => {
    if (!classifyMutation.data) return;
    const catVal = classifyMutation.data.category_code || classifyMutation.data.category;
    updateTicketMutation.mutate({
      priority: classifyMutation.data.priority,
      category_id: catVal
    }, {
      onSuccess: () => {
        classifyMutation.reset();
        setSuccessNotice('Đã áp dụng phân loại AI thành công!');
        queryClient.invalidateQueries({ queryKey: ['ticket', id] });
      }
    });
  };

  const handleOpenManualEdit = () => {
    setEditCategory(ticket?.category_id || ticket?.category_name || 'UNCATEGORIZED');
    setEditPriority(ticket?.priority || 'P3');
    setEditStatus(ticket?.status || 'NEW');
    setIsEditModalOpen(true);
  };

  const handleSaveManualEdit = (e: React.FormEvent) => {
    e.preventDefault();
    updateTicketMutation.mutate({
      category_id: editCategory,
      priority: editPriority,
      status: editStatus
    }, {
      onSuccess: () => {
        setIsEditModalOpen(false);
        setSuccessNotice('Đã cập nhật phân loại và trạng thái thành công!');
        queryClient.invalidateQueries({ queryKey: ['ticket', id] });
      }
    });
  };

  const handleCloseTicket = () => {
    const isClosed = ticket?.status === 'RESOLVED' || ticket?.status === 'CLOSED';
    const nextStatus = isClosed ? 'PROCESSING' : 'RESOLVED';
    updateTicketMutation.mutate({ status: nextStatus });
  };

  if (isTicketLoading) {
    return (
      <Layout>
        <div className="flex justify-center p-12 h-full items-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
        </div>
      </Layout>
    );
  }

  if (!ticket) {
    return (
      <Layout>
        <div className="p-8 text-center text-slate-500">Không tìm thấy thông tin ticket</div>
      </Layout>
    );
  }

  const isRequester = currentUser?.role_name === 'REQUESTER';
  const isTicketClosed = ticket.status === 'RESOLVED' || ticket.status === 'CLOSED';

  const getUserAvatar = (name?: string, userId?: string) => {
    const isCurrentAdmin = (currentUser && (name === currentUser.full_name || userId === currentUser.id)) || name?.includes('Admin') || name === 'System Administrator';
    if (isCurrentAdmin) {
      const saved = localStorage.getItem('user_avatar');
      if (saved) return saved;
    }
    if (userId) {
      const userCustom = localStorage.getItem(`user_avatar_${userId}`);
      if (userCustom) return userCustom;
    }
    const sum = (name || userId || 'U').split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const avatarIndex = (sum % 39) + 1;
    return `/avatar/${String(avatarIndex).padStart(2, '0')}.jpg`;
  };

  const getCategoryNameFromCode = (code?: string) => {
    switch (code) {
      case 'ACCOUNT_AUTH': return 'Tài khoản & Xác thực';
      case 'SOFTWARE_BUG': return 'Bug Phần mềm';
      case 'NETWORK_INFRA': return 'Hạ tầng Mạng';
      case 'ACCESS_RESOURCE': return 'Cấp quyền & Tài nguyên';
      case 'TECH_GUIDE': return 'Hướng dẫn Kỹ thuật';
      case 'DEVICE': return 'Thiết bị & Máy in';
      case 'UNCATEGORIZED': return 'Chưa phân loại';
      default: return code || 'Chưa phân loại';
    }
  };

  const getCategoryLabel = (t: any) => {
    if (t?.category_name) return t.category_name;
    const raw = t?.category_id;
    if (raw && !raw.includes('-') && raw.length < 30) return getCategoryNameFromCode(raw);
    const text = `${t?.title || ''} ${t?.description || ''}`.toLowerCase();
    if (text.includes('máy in') || text.includes('driver')) return 'Thiết bị & Máy in';
    if (text.includes('quyền') || text.includes('thư mục') || text.includes('mkt') || text.includes('truy cập')) return 'Cấp quyền & Tài nguyên';
    if (text.includes('crm') || text.includes('đăng nhập') || text.includes('mật khẩu') || text.includes('tài khoản')) return 'Tài khoản & Xác thực';
    if (text.includes('kế toán') || text.includes('báo cáo') || text.includes('phần mềm') || text.includes('excel') || text.includes('bug')) return 'Bug Phần mềm';
    if (text.includes('mạng') || text.includes('wifi') || text.includes('vpn') || text.includes('internet')) return 'Hạ tầng Mạng';
    return 'Hướng dẫn Kỹ thuật';
  };

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'NEW':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span> Mới tạo
          </span>
        );
      case 'PROCESSING':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Đang xử lý
          </span>
        );
      case 'RESOLVED':
      case 'CLOSED':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Đã đóng
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            {status}
          </span>
        );
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch(priority) {
      case 'P1':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> P1 - Khẩn cấp
          </span>
        );
      case 'P2':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> P2 - Cao
          </span>
        );
      case 'P3':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span> P3 - Trung bình
          </span>
        );
      case 'P4':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span> P4 - Thấp
          </span>
        );
      default:
        return <span className="text-xs font-semibold text-slate-700">{priority}</span>;
    }
  };

  return (
    <Layout>
      <div className="flex flex-col h-full bg-[#f8fafc] text-slate-900 overflow-hidden">
        
        {/* Top Navigation Bar */}
        <div className="bg-white border-b border-slate-200 px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-20 shadow-2xs">
          <div className="flex items-center gap-3">
            <Link 
              to="/tickets" 
              className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-500 hover:text-slate-900 cursor-pointer border border-slate-200"
              title="Quay lại danh sách tickets"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="text-sm font-bold font-mono tracking-tight text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-100">
                  {ticket.ticket_code}
                </span>
                {getStatusBadge(ticket.status)}
                {ticket.priority && getPriorityBadge(ticket.priority)}
              </div>
              <h1 className="text-base font-bold text-slate-900 mt-1 truncate max-w-2xl">
                {ticket.title}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 self-end sm:self-center">
            {!isRequester && (
              <>
                <button 
                  onClick={handleOpenManualEdit}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-all shadow-2xs cursor-pointer"
                  title="Chỉnh sửa phân loại và trạng thái"
                >
                  <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                  <span>Sửa phân loại</span>
                </button>
                <button 
                  onClick={() => classifyMutation.mutate()}
                  disabled={classifyMutation.isPending}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-700 rounded-xl text-xs font-semibold transition-all shadow-2xs cursor-pointer disabled:opacity-50"
                  title="AI Triage tự động phân loại lại"
                >
                  <Sparkles className={`w-3.5 h-3.5 text-purple-600 ${classifyMutation.isPending ? 'animate-spin' : ''}`} />
                  <span>{classifyMutation.isPending ? 'Đang phân tích...' : 'AI Phân loại lại'}</span>
                </button>
              </>
            )}

            <button 
              onClick={handleCloseTicket}
              disabled={updateTicketMutation.isPending}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-all shadow-2xs cursor-pointer disabled:opacity-50 ${
                isTicketClosed
                  ? 'bg-slate-800 hover:bg-slate-900 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {isTicketClosed ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5" /> 
                  <span>Mở lại Ticket</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" /> 
                  <span>Đóng Ticket</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Global Notices */}
        {successNotice && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-6 py-2.5 flex items-center justify-between text-xs font-semibold text-emerald-800 animate-in slide-in-from-top duration-200">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              {successNotice}
            </div>
            <button onClick={() => setSuccessNotice(null)} className="text-emerald-600 hover:text-emerald-800 p-1">✕</button>
          </div>
        )}

        {errorNotice && (
          <div className="bg-rose-50 border-b border-rose-200 px-6 py-2.5 flex items-center justify-between text-xs font-semibold text-rose-800 animate-in slide-in-from-top duration-200">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600" />
              {errorNotice}
            </div>
            <button onClick={() => setErrorNotice(null)} className="text-rose-600 hover:text-rose-800 p-1">✕</button>
          </div>
        )}

        {/* Main Content Area: 2 Columns */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          
          {/* Left Column: Conversation Stream & Composer */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6">
            
            {/* AI Classification Suggestion Alert */}
            {classifyMutation.isSuccess && classifyMutation.data && (
              <div className="p-4 sm:p-5 rounded-2xl border border-purple-200 bg-purple-50/60 flex flex-col sm:flex-row items-start gap-4 shadow-sm animate-in fade-in duration-200">
                <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl shrink-0">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      Gợi ý phân loại từ AI Triage
                      <span className="text-[11px] bg-emerald-100 text-emerald-700 border border-emerald-200 px-2.5 py-0.5 rounded-full font-semibold">
                        {(classifyMutation.data.confidence_score * 100).toFixed(0)}% Độ tin cậy
                      </span>
                    </h4>
                  </div>
                  
                  <p className="text-xs sm:text-sm mt-1.5 text-slate-700 leading-relaxed">
                    Đề xuất gán danh mục <span className="font-semibold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-md border border-indigo-200">[{getCategoryNameFromCode(classifyMutation.data.category || classifyMutation.data.category_code)}]</span> với mức ưu tiên <span className="font-semibold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-md border border-rose-200">
                      {classifyMutation.data.priority === 'P1' ? 'P1 - Khẩn cấp' : classifyMutation.data.priority === 'P2' ? 'P2 - Cao' : classifyMutation.data.priority === 'P3' ? 'P3 - Trung bình' : 'P4 - Thấp'}
                    </span>.
                  </p>

                  <div className="flex items-center gap-2.5 mt-3">
                    <button 
                      onClick={handleApplyAiClassification}
                      disabled={updateTicketMutation.isPending}
                      className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 rounded-xl transition-all shadow-2xs cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Áp dụng ngay</span>
                    </button>
                    <button 
                      onClick={() => classifyMutation.reset()}
                      className="text-xs font-semibold bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 px-3 py-1.5 rounded-xl transition-colors cursor-pointer"
                    >
                      Bỏ qua
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* AI Summary Banner */}
            {summarizeMutation.isSuccess && summarizeMutation.data && (
              <div className="bg-indigo-50/70 border border-indigo-200/80 rounded-2xl p-5 shadow-sm animate-in fade-in duration-200">
                <h4 className="font-bold text-slate-900 flex items-center gap-2 mb-2 text-xs uppercase tracking-wide">
                  <Bot className="w-4 h-4 text-indigo-600" /> Tóm tắt lịch sử hỗ trợ bằng AI (Summarizer)
                </h4>
                <div className="bg-white p-4 rounded-xl border border-indigo-100 shadow-2xs">
                  <MarkdownView content={summarizeMutation.data.summary} />
                </div>
              </div>
            )}

            {/* Original Request Card */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
              <div className="px-5 py-4 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden shadow-2xs ring-2 ring-indigo-100">
                    <img 
                      src={getUserAvatar(ticket.requester_name, ticket.requester_id)} 
                      alt={ticket.requester_name || 'Khách hàng'}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                    <span>{(ticket.requester_name || 'U')[0].toUpperCase()}</span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">
                        {ticket.requester_name || 'Khách hàng'}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-600 bg-slate-200/70 px-2 py-0.5 rounded-full">
                        Người tạo yêu cầu
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      Đã gửi lúc: {formatTicketDate(ticket.created_at)}
                    </span>
                  </div>
                </div>

                <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
                  {getCategoryLabel(ticket)}
                </span>
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                <MarkdownView content={ticket.description || 'Không có mô tả chi tiết.'} />

                {/* Quote Action for other users only (Never quote yourself!) */}
                {currentUser?.id !== ticket.requester_id && (
                  <div className="pt-3 border-t border-slate-100 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setReplyingTo({
                          id: 'original',
                          author: ticket.requester_name || 'Khách hàng',
                          text: ticket.description || ticket.title
                        });
                        setTimeout(() => replyTextareaRef.current?.focus(), 100);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 border border-slate-200 hover:border-indigo-200 text-xs font-semibold transition-all cursor-pointer"
                    >
                      <Quote className="w-3.5 h-3.5" />
                      <span>Trích dẫn yêu cầu này</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Conversation Timeline & Comments */}
            <div className="space-y-4">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2 uppercase tracking-wider">
                  <MessageSquare className="w-4 h-4 text-indigo-600" /> 
                  Lịch sử trao đổi & Phản hồi ({comments.length})
                </h3>
              </div>

              {comments.length === 0 ? (
                <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-slate-200 text-slate-400 space-y-1">
                  <p className="text-xs font-semibold">Chưa có phản hồi nào được ghi nhận</p>
                  <p className="text-[11px] text-slate-400">Hãy nhập nội dung bên dưới để trao đổi trực tiếp.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {comments.map((cmt, idx) => {
                    const isStaff = cmt.user_role === 'ADMIN' || cmt.user_role === 'SUPPORT_AGENT' || cmt.user_role === 'TEAM_LEAD' || cmt.user_role?.toUpperCase().includes('SUPPORT');
                    const isOwnMessage = currentUser?.id === cmt.user_id;
                    const rating = commentRatings[cmt.id] || 0;
                    const { replyAuthor, replySnippet, cleanContent } = parseCommentContent(cmt.content);

                    return (
                      <div 
                        key={cmt.id} 
                        className={`rounded-2xl border transition-all shadow-2xs overflow-hidden ${
                          cmt.is_internal 
                            ? 'bg-amber-50/60 border-amber-200' 
                            : isStaff 
                              ? 'bg-white border-indigo-200/80 ring-1 ring-indigo-500/5' 
                              : 'bg-white border-slate-200'
                        }`}
                      >
                        {/* Comment Header */}
                        <div className={`px-5 py-3 border-b flex items-center justify-between flex-wrap gap-2 ${
                          cmt.is_internal ? 'bg-amber-100/40 border-amber-200/80' : 'bg-slate-50/60 border-slate-100'
                        }`}>
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden shadow-2xs ${
                              isStaff ? 'bg-indigo-600 text-white' : 'bg-slate-700 text-white'
                            }`}>
                              <img 
                                src={getUserAvatar(cmt.user_name, cmt.user_id)} 
                                alt={cmt.user_name || 'User'} 
                                className="w-full h-full object-cover"
                                onError={(e) => { e.currentTarget.style.display = 'none'; }}
                              />
                              <span>{(cmt.user_name || 'U')[0].toUpperCase()}</span>
                            </div>

                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-slate-900 text-xs">
                                {cmt.user_name || (isStaff ? 'Kỹ thuật viên' : 'Khách hàng')}
                              </span>
                              
                              {cmt.is_internal ? (
                                <span className="text-[10px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                                  <Lock className="w-3 h-3" /> Ghi chú nội bộ
                                </span>
                              ) : isStaff ? (
                                <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                                  <ShieldCheck className="w-3 h-3 text-indigo-600" /> Đội ngũ Hỗ trợ
                                </span>
                              ) : (
                                <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
                                  Khách hàng
                                </span>
                              )}

                              {isOwnMessage && (
                                <span className="text-[10px] font-semibold text-indigo-600 bg-indigo-50 px-1.5 py-0.2 rounded">
                                  (Bạn)
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-3 text-[11px] text-slate-400">
                            <span>{formatTicketDate(cmt.created_at)}</span>
                            <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-[10px] text-slate-500">
                              #{idx + 1}
                            </span>
                          </div>
                        </div>

                        {/* Comment Body */}
                        <div className="p-5 space-y-3">
                          {/* Quoted context preview if exists */}
                          {replyAuthor && (
                            <div className="p-2.5 rounded-xl bg-slate-50 border-l-4 border-indigo-500 text-xs text-slate-700">
                              <span className="font-semibold text-indigo-900">Trích dẫn @{replyAuthor}:</span>{' '}
                              <span className="italic text-slate-600">"{replySnippet}"</span>
                            </div>
                          )}

                          <MarkdownView content={cleanContent} />

                          {/* Footer Actions: Rating (for customer) and Quote (for other users) */}
                          <div className="pt-3 border-t border-slate-100 flex items-center justify-between flex-wrap gap-2">
                            {/* 5-Star Rating: Only on Staff responses, visible to Requester */}
                            {isStaff && !cmt.is_internal && isRequester ? (
                              <div className="flex items-center gap-2 bg-amber-50/60 px-3 py-1 rounded-xl border border-amber-200/60">
                                <span className="text-[11px] font-semibold text-amber-900">Đánh giá hỗ trợ:</span>
                                <div className="flex items-center gap-0.5">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                      key={star}
                                      type="button"
                                      onClick={() => handleRateComment(cmt.id, star)}
                                      className="p-0.5 text-slate-300 hover:text-amber-400 transition-colors cursor-pointer"
                                      title={`Đánh giá ${star} sao`}
                                    >
                                      <Star className={`w-3.5 h-3.5 ${
                                        star <= rating 
                                          ? 'fill-amber-400 text-amber-400' 
                                          : 'text-slate-300'
                                      }`} />
                                    </button>
                                  ))}
                                </div>
                                {rating > 0 && (
                                  <span className="text-[10px] font-bold text-amber-700">
                                    {rating}/5 ⭐
                                  </span>
                                )}
                              </div>
                            ) : (
                              <div></div>
                            )}

                            {/* Quote button (NEVER show on your own messages!) */}
                            {!isOwnMessage && (
                              <button
                                type="button"
                                onClick={() => {
                                  setReplyingTo({
                                    id: cmt.id,
                                    author: cmt.user_name || (isStaff ? 'Kỹ thuật viên' : 'Khách hàng'),
                                    text: cleanContent
                                  });
                                  setTimeout(() => replyTextareaRef.current?.focus(), 100);
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 border border-slate-200 hover:border-indigo-200 text-xs font-semibold transition-all cursor-pointer ml-auto"
                              >
                                <Quote className="w-3.5 h-3.5" />
                                <span>Trích dẫn</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            {/* Unified Modern Interactive Composer (Reply Box) */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mt-6">
              
              {/* Header Tabs: Public Reply vs Internal Note (Staff only) */}
              <div className="px-5 py-3 bg-slate-50/90 border-b border-slate-200/80 flex items-center justify-between flex-wrap gap-2">
                {!isRequester ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsInternalNote(false)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                        !isInternalNote 
                          ? 'bg-indigo-600 text-white shadow-2xs' 
                          : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                      }`}
                    >
                      <Globe className="w-3.5 h-3.5" /> Phản hồi công khai
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsInternalNote(true)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                        isInternalNote 
                          ? 'bg-amber-600 text-white shadow-2xs' 
                          : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                      }`}
                    >
                      <Lock className="w-3.5 h-3.5" /> Ghi chú nội bộ
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-indigo-600" /> Gửi phản hồi / Bổ sung thông tin
                    </span>
                  </div>
                )}

                {/* AI Assistant Quick Tools */}
                {!isRequester && (
                  <div className="flex items-center gap-2">
                    <button 
                      type="button"
                      onClick={() => suggestMutation.mutate()}
                      disabled={suggestMutation.isPending}
                      className="text-xs font-semibold px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-xl transition-all inline-flex items-center gap-1.5 shadow-2xs cursor-pointer disabled:opacity-50"
                      title="AI Copilot tự động gợi ý câu trả lời nháp từ cơ sở tri thức"
                    >
                      <Sparkles className={`w-3.5 h-3.5 text-indigo-600 ${suggestMutation.isPending ? 'animate-spin' : ''}`} />
                      <span>{suggestMutation.isPending ? 'AI đang soạn thảo...' : 'Gợi ý AI (Copilot)'}</span>
                    </button>
                    <button 
                      type="button"
                      onClick={() => summarizeMutation.mutate()}
                      disabled={summarizeMutation.isPending}
                      className="text-xs font-semibold px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl transition-all inline-flex items-center gap-1.5 shadow-2xs cursor-pointer disabled:opacity-50"
                      title="Tóm tắt ngắn gọn lịch sử trao đổi"
                    >
                      <Bot className={`w-3.5 h-3.5 text-slate-600 ${summarizeMutation.isPending ? 'animate-bounce' : ''}`} />
                      <span>Tóm tắt</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Active Quoted Banner */}
              {replyingTo && (
                <div className="mx-5 mt-4 p-3 bg-indigo-50/80 border border-indigo-200 rounded-xl flex items-center justify-between gap-2 text-xs text-indigo-950 animate-in fade-in duration-150">
                  <div className="flex items-center gap-2 min-w-0">
                    <Quote className="w-4 h-4 text-indigo-600 shrink-0" />
                    <div className="truncate">
                      <span className="font-bold">Đang trích dẫn @{replyingTo.author}:</span>{' '}
                      <span className="italic text-slate-600 truncate">"{replyingTo.text.slice(0, 70)}..."</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReplyingTo(null)}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-white transition-colors cursor-pointer shrink-0"
                    title="Hủy trích dẫn"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Reply Form */}
              <form onSubmit={handleSendReply} className="p-5 space-y-4">
                <textarea 
                  ref={replyTextareaRef}
                  required
                  rows={5}
                  onKeyDown={handleKeyDown}
                  className={`w-full resize-none border rounded-xl p-4 text-sm font-normal focus:outline-none transition-all leading-relaxed ${
                    isInternalNote 
                      ? 'border-amber-200 bg-amber-50/30 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-900 placeholder-amber-400/80' 
                      : 'border-slate-200 bg-slate-50/40 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-900 placeholder-slate-400'
                  }`}
                  placeholder={
                    isInternalNote 
                      ? "🔒 Nhập ghi chú nội bộ (Chỉ nhân viên và quản trị viên mới nhìn thấy)..."
                      : isRequester
                        ? "Nhập câu hỏi hoặc phản hồi thêm cho đội ngũ kỹ thuật viên..."
                        : "Nhập nội dung phản hồi gửi trực tiếp cho khách hàng..."
                  }
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                />

                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="hidden sm:inline">Phím tắt:</span>
                    <kbd className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-[11px] font-mono text-slate-600">
                      Ctrl + Enter
                    </kbd>
                    <span>để gửi nhanh</span>
                  </div>

                  <button 
                    type="submit"
                    disabled={addCommentMutation.isPending || !replyText.trim()}
                    className={`inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs text-white transition-all shadow-2xs disabled:opacity-50 cursor-pointer ${
                      isInternalNote 
                        ? 'bg-amber-600 hover:bg-amber-700' 
                        : 'bg-indigo-600 hover:bg-indigo-700'
                    }`}
                  >
                    {addCommentMutation.isPending ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <>
                        <span>{isInternalNote ? 'Lưu ghi chú' : 'Gửi phản hồi'}</span>
                        <Send className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

          </div>

          {/* Right Column: Ticket Meta Sidebar */}
          <div className="w-full lg:w-80 xl:w-96 border-t lg:border-t-0 lg:border-l border-slate-200 bg-white p-6 space-y-6 shrink-0 overflow-y-auto">
            
            {/* Ticket Properties */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-100">
                <Info className="w-4 h-4 text-indigo-600" /> Thông tin Ticket
              </h3>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-slate-400 block mb-1">Mã Ticket</span>
                  <span className="font-mono font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100 inline-block">
                    {ticket.ticket_code}
                  </span>
                </div>

                <div>
                  <span className="text-slate-400 block mb-1">Trạng thái</span>
                  <div>{getStatusBadge(ticket.status)}</div>
                </div>

                <div>
                  <span className="text-slate-400 block mb-1">Mức độ ưu tiên</span>
                  <div>{ticket.priority && getPriorityBadge(ticket.priority)}</div>
                </div>

                <div>
                  <span className="text-slate-400 block mb-1">Danh mục sự cố</span>
                  <span className="font-semibold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 inline-block">
                    {getCategoryLabel(ticket)}
                  </span>
                </div>

                <div>
                  <span className="text-slate-400 block mb-1">Người tạo yêu cầu</span>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center font-bold text-[10px] text-slate-700">
                      {(ticket.requester_name || 'U')[0].toUpperCase()}
                    </div>
                    <span className="font-semibold text-slate-800">
                      {ticket.requester_name || 'Khách hàng'}
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-slate-400 block mb-1">Thời gian khởi tạo</span>
                  <span className="text-slate-700 font-medium">
                    {formatTicketDate(ticket.created_at)}
                  </span>
                </div>
              </div>
            </div>

            {/* SLA Policy Tracking */}
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-100">
                <Clock className="w-4 h-4 text-amber-600" /> Cam kết dịch vụ (SLA)
              </h3>

              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <span className="text-slate-500 font-medium block">Hạn phản hồi đầu tiên:</span>
                  <span className="font-bold text-slate-800 block">
                    {ticket.first_response_due_at ? formatTicketDate(ticket.first_response_due_at) : 'Trong vòng 4 giờ'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
                  <span className="text-slate-500 font-medium block">Hạn giải quyết sự cố:</span>
                  <span className="font-bold text-slate-800 block">
                    {ticket.resolution_due_at ? formatTicketDate(ticket.resolution_due_at) : 'Trong vòng 24 giờ'}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions Panel */}
            {!isRequester && (
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-slate-100">
                  <SlidersHorizontal className="w-4 h-4 text-indigo-600" /> Thao tác nhanh
                </h3>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={handleOpenManualEdit}
                    className="w-full text-left px-3.5 py-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl text-xs font-semibold text-slate-700 border border-slate-200 transition-colors cursor-pointer flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2">
                      <Edit3 className="w-3.5 h-3.5 text-slate-500" /> Đổi phân loại & Trạng thái
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                  <button
                    type="button"
                    onClick={() => classifyMutation.mutate()}
                    disabled={classifyMutation.isPending}
                    className="w-full text-left px-3.5 py-2.5 bg-purple-50 hover:bg-purple-100 rounded-xl text-xs font-semibold text-purple-700 border border-purple-200 transition-colors cursor-pointer flex items-center justify-between disabled:opacity-50"
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-purple-600" /> Chạy lại AI Triage
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-purple-400" />
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>

      </div>

      {/* Manual Edit Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
                  <SlidersHorizontal className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Chỉnh sửa phân loại bằng tay</h3>
                  <p className="text-[11px] text-slate-400">Thay đổi trực tiếp danh mục, mức ưu tiên & trạng thái</p>
                </div>
              </div>
              <button 
                type="button" 
                onClick={() => setIsEditModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveManualEdit} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-indigo-600" /> Danh mục hỗ trợ
                </label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="ACCOUNT_AUTH">Tài khoản & Xác thực (ACCOUNT_AUTH)</option>
                  <option value="SOFTWARE_BUG">Bug Phần mềm (SOFTWARE_BUG)</option>
                  <option value="NETWORK_INFRA">Hạ tầng Mạng (NETWORK_INFRA)</option>
                  <option value="ACCESS_RESOURCE">Cấp quyền & Tài nguyên (ACCESS_RESOURCE)</option>
                  <option value="DEVICE">Thiết bị & Máy in (DEVICE)</option>
                  <option value="TECH_GUIDE">Hướng dẫn Kỹ thuật (TECH_GUIDE)</option>
                  <option value="UNCATEGORIZED">Chưa phân loại (UNCATEGORIZED)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-indigo-600" /> Mức độ ưu tiên
                </label>
                <select
                  value={editPriority}
                  onChange={(e) => setEditPriority(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="P1">P1 - Khẩn cấp (Sự cố toàn hệ thống)</option>
                  <option value="P2">P2 - Cao (Ảnh hưởng tiến độ công việc)</option>
                  <option value="P3">P3 - Trung bình (Vấn đề thông thường)</option>
                  <option value="P4">P4 - Thấp (Yêu cầu tư vấn/hướng dẫn)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-indigo-600" /> Trạng thái Ticket
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                >
                  <option value="NEW">Mới tạo (NEW)</option>
                  <option value="PROCESSING">Đang xử lý (PROCESSING)</option>
                  <option value="RESOLVED">Đã giải quyết (RESOLVED)</option>
                  <option value="CLOSED">Đóng Ticket (CLOSED)</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={updateTicketMutation.isPending}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-2xs transition-all disabled:opacity-50 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {updateTicketMutation.isPending ? 'Đang lưu...' : 'Lưu thay đổi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default TicketDetailPage;
