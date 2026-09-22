import { formatErrorMessage } from '../utils/formatError';
import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import { ticketApi } from '../services/ticketApi';
import { authApi } from '../services/authApi';
import { api } from '../services/api';
import { 
  ArrowLeft, Sparkles, MessageSquare, Clock, Send, Bot, 
  Check, Info, Tag, CheckCircle2, X, SlidersHorizontal, Layers,
  AlertCircle, RotateCcw, Star, Quote, Lock, Globe, User as UserIcon,
  ShieldCheck, Calendar, ChevronRight, HelpCircle, Copy, AlertTriangle,
  FileText, CheckCircle, Zap, ChevronDown, ChevronUp, Maximize2, Minimize2, Trash2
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

const QUICK_TEMPLATES = [
  {
    title: 'Xin ảnh/log lỗi',
    text: 'Kính gửi Quý khách,\n\nĐể đội ngũ kỹ thuật có thể kiểm tra và xử lý nhanh nhất, xin Quý khách vui lòng cung cấp thêm:\n1. Ảnh chụp màn hình thông báo lỗi chi tiết.\n2. Thiết bị/trình duyệt đang sử dụng và các bước thao tác dẫn đến lỗi.\n\nTrân trọng cảm ơn Quý khách!'
  },
  {
    title: 'Đang xử lý',
    text: 'Chào Quý khách,\n\nBộ phận kỹ thuật đã tiếp nhận yêu cầu và đang tiến hành kiểm tra trên hệ thống. Chúng tôi sẽ cập nhật kết quả xử lý sớm nhất có thể.\n\nTrân trọng!'
  },
  {
    title: 'Đã khắc phục',
    text: 'Kính gửi Quý khách,\n\nSự cố trên đã được đội ngũ kỹ thuật kiểm tra và khắc phục hoàn tất. Quý khách vui lòng kiểm tra lại tính năng. Nếu vẫn cần hỗ trợ thêm, Quý khách hãy phản hồi ngay tại ticket này nhé.\n\nChúc Quý khách một ngày làm việc hiệu quả!'
  },
  {
    title: 'Ghi chú xác minh',
    text: 'Đã kiểm tra log hệ thống: phát hiện timeout tại dịch vụ xác thực. Đang phối hợp cùng đội hạ tầng để khắc phục.'
  }
];

export const TicketDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [replyText, setReplyText] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [isExpandedComposer, setIsExpandedComposer] = useState(false);
  const [isDescriptionCollapsed, setIsDescriptionCollapsed] = useState(false);
  const [showTemplatesDropdown, setShowTemplatesDropdown] = useState(false);
  const [replyingTo, setReplyingTo] = useState<{
    id: string;
    author: string;
    text: string;
  } | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [avatarVersion, setAvatarVersion] = useState(0);
  const replyTextareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-resize textarea when content changes
  useEffect(() => {
    if (replyTextareaRef.current && !isExpandedComposer) {
      replyTextareaRef.current.style.height = 'auto';
      const targetHeight = Math.min(Math.max(replyTextareaRef.current.scrollHeight, 84), 300);
      replyTextareaRef.current.style.height = `${targetHeight}px`;
    }
  }, [replyText, isExpandedComposer]);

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
    setSuccessNotice(`⭐ Đã ghi nhận đánh giá ${rating} sao cho phản hồi!`);
    setTimeout(() => setSuccessNotice(null), 3500);
  };

  const formatTicketDate = (dateStr?: string | null) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    const pad = (n: number) => n.toString().padStart(2, '0');
    const day = pad(d.getDate());
    const month = pad(d.getMonth() + 1);
    const year = d.getFullYear();
    const hours = pad(d.getHours());
    const minutes = pad(d.getMinutes());
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  };

  const getSlaStatus = (dueAt?: string | null, doneAt?: string | null) => {
    if (doneAt) {
      const isLate = dueAt && new Date(doneAt) > new Date(dueAt);
      return {
        state: isLate ? 'completed_late' : 'completed_on_time',
        badge: isLate ? 'Hoàn thành trễ' : 'Đúng chuẩn SLA',
        color: isLate ? 'text-amber-700 bg-amber-50 border-amber-200' : 'text-emerald-700 bg-emerald-50 border-emerald-200',
        detail: `Xong: ${formatTicketDate(doneAt)}`
      };
    }
    if (!dueAt) {
      return {
        state: 'not_set',
        badge: 'Trong 24h',
        color: 'text-slate-600 bg-slate-100 border-slate-200',
        detail: 'Đang theo dõi chuẩn'
      };
    }
    const now = new Date();
    const due = new Date(dueAt);
    const diffMs = due.getTime() - now.getTime();
    if (diffMs < 0) {
      const hoursLate = Math.max(1, Math.round(Math.abs(diffMs) / (1000 * 60 * 60)));
      return {
        state: 'breached',
        badge: 'Quá hạn SLA',
        color: 'text-rose-700 bg-rose-50 border-rose-200 font-bold',
        detail: `Trễ ${hoursLate >= 24 ? `${Math.floor(hoursLate / 24)} ngày` : `${hoursLate} giờ`}`
      };
    }
    const hoursLeft = Math.round(diffMs / (1000 * 60 * 60));
    if (hoursLeft <= 2) {
      return {
        state: 'urgent',
        badge: 'Sắp hết hạn',
        color: 'text-amber-800 bg-amber-100 border-amber-300 font-bold',
        detail: `Còn ${Math.max(1, Math.round(diffMs / (1000 * 60)))} phút`
      };
    }
    return {
      state: 'active',
      badge: 'Đang trong hạn',
      color: 'text-indigo-700 bg-indigo-50 border-indigo-200 font-semibold',
      detail: hoursLeft >= 24 ? `Còn ${Math.floor(hoursLeft / 24)} ngày` : `Còn ${hoursLeft} giờ`
    };
  };

  useEffect(() => {
    const handleAvatarChange = () => setAvatarVersion(v => v + 1);
    window.addEventListener('avatarChanged', handleAvatarChange);
    window.addEventListener('storage', handleAvatarChange);
    return () => {
      window.removeEventListener('avatarChanged', handleAvatarChange);
      window.removeEventListener('storage', handleAvatarChange);
    };
  }, []);

  const { data: usersList = [] } = useQuery({
    queryKey: ['usersList'],
    queryFn: () => authApi.getCurrentUser().then(() => ticketApi.getTickets().then(() => api.get('/users/').then((r: any) => r.data).catch(() => []))),
    staleTime: 5 * 60 * 1000,
    enabled: true
  });

  const availableAgents: any[] = Array.isArray(usersList) ? usersList.filter((u: any) => Boolean(u && (u.role_name === "SUPPORT_AGENT" || u.role_name === "TEAM_LEAD" || u.role_name === "ADMIN"))) : [];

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
      setErrorNotice(formatErrorMessage(err, 'Lỗi khi gửi phản hồi.'));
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

  const deleteTicketMutation = useMutation({
    mutationFn: () => ticketApi.deleteTicket(id!),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['tickets'] });
      alert(data?.message || 'Đã xóa ticket thành công!');
      navigate('/tickets');
    },
    onError: (err: any) => {
      alert(err.response?.data?.detail || 'Xóa ticket thất bại.');
    }
  });

  // 5. Update Ticket Status / Priority / Category Mutation
  const updateTicketMutation = useMutation({
    mutationFn: (data: any) => ticketApi.updateTicket(id!, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['ticket', id] });
      if (variables.status === 'RESOLVED' || variables.status === 'CLOSED') {
        setSuccessNotice('Đã đóng / giải quyết ticket thành công!');
      } else if (variables.status === 'PROCESSING') {
        setSuccessNotice('Đã chuyển trạng thái sang Đang xử lý!');
      } else {
        setSuccessNotice('Đã cập nhật thông tin ticket thành công!');
      }
      setTimeout(() => setSuccessNotice(null), 3000);
    },
    onError: (err: any) => {
      setErrorNotice(formatErrorMessage(err, 'Lỗi khi cập nhật ticket.'));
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
      }
    });
  };

  const handleCloseTicket = () => {
    const isClosed = ticket?.status === 'RESOLVED' || ticket?.status === 'CLOSED';
    const nextStatus = isClosed ? 'PROCESSING' : 'RESOLVED';
    updateTicketMutation.mutate({ status: nextStatus });
  };

  const handleCopyCode = () => {
    if (!ticket?.ticket_code) return;
    navigator.clipboard.writeText(ticket.ticket_code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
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
  const isAdmin = currentUser?.role_name === 'ADMIN';

  const handleDeleteTicket = () => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa vĩnh viễn ticket [${ticket?.ticket_code}] không?\nToàn bộ bình luận và lịch sử trao đổi của ticket này sẽ bị xóa và không thể khôi phục!`)) {
      deleteTicketMutation.mutate();
    }
  };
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
    const sum = String(name || userId || 'U').split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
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

  // SLA calculations
  const responseSla = getSlaStatus(ticket.first_response_due_at, ticket.first_responded_at);
  const resolutionSla = getSlaStatus(ticket.resolution_due_at, ticket.resolved_at || ticket.closed_at);

  return (
    <Layout>
      <div className="flex flex-col h-[calc(100vh-64px)] bg-[#f8fafc] overflow-hidden">
        
        {/* COMPACT ALL-IN-ONE TOP TOOLBAR (Tích hợp quản lý gọn gàng trên thanh tiêu đề) */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-2.5 shrink-0 flex items-center justify-between gap-3 z-10 shadow-2xs flex-wrap sm:flex-nowrap">
          
          {/* Left: Navigation, Code, Title */}
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <Link 
              to="/tickets" 
              className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors text-slate-500 hover:text-slate-900 cursor-pointer border border-slate-200 shrink-0"
              title="Quay lại danh sách tickets"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>

            <button
              type="button"
              onClick={handleCopyCode}
              className="group inline-flex items-center gap-1.5 text-xs font-bold font-mono tracking-tight text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-lg border border-indigo-200/80 transition-colors cursor-pointer shrink-0"
              title="Sao chép mã ticket"
            >
              <span>{ticket.ticket_code}</span>
              {copiedCode ? (
                <Check className="w-3 h-3 text-emerald-600" />
              ) : (
                <Copy className="w-3 h-3 text-indigo-400 group-hover:text-indigo-700" />
              )}
            </button>

            <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate min-w-0" title={ticket.title}>
              {ticket.title}
            </h1>
          </div>

          {/* Right: Inline Quick Controls (Trạng thái, Độ ưu tiên, Danh mục, SLA, Nút Đóng) */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
            {isAdmin && (
              <button
                type="button"
                onClick={handleDeleteTicket}
                disabled={deleteTicketMutation.isPending}
                title="Xóa vĩnh viễn ticket (Chỉ Quản trị viên)"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-semibold border border-rose-200 transition-colors cursor-pointer disabled:opacity-50"
              >
                {deleteTicketMutation.isPending ? (
                  <div className="w-3.5 h-3.5 border-2 border-rose-600 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                )}
                <span>Xóa ticket</span>
              </button>
            )}

            {!isRequester && (
              <>
                {/* Assigned Agent Dropdown */}
                <div className="relative">
                  <select
                    value={ticket.assigned_agent_id || ''}
                    disabled={updateTicketMutation.isPending}
                    onChange={(e) => updateTicketMutation.mutate({ assigned_agent_id: e.target.value || null })}
                    className="text-xs font-semibold px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer transition-all pr-7 appearance-none"
                    title="Phân công nhân viên xử lý"
                  >
                    <option value="">👤 Chưa phân công</option>
                    {(availableAgents || []).map((agent: any) => (
                      <option key={agent.id} value={agent.id}>
                        👤 {agent?.full_name || 'Nhân viên'} ({agent?.role_name === 'TEAM_LEAD' ? 'Lead' : (agent?.role_name === 'ADMIN' ? 'Admin' : 'Agent')})
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                {/* Status Dropdown */}
                <div className="relative">
                  <select
                    value={ticket.status}
                    disabled={updateTicketMutation.isPending}
                    onChange={(e) => updateTicketMutation.mutate({ status: e.target.value })}
                    className="text-xs font-semibold px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer transition-all pr-7 appearance-none"
                    title="Thay đổi trạng thái"
                  >
                    <option value="NEW">🟢 Mới tạo</option>
                    <option value="PROCESSING">🟡 Đang xử lý</option>
                    <option value="WAITING_CUSTOMER">🔵 Chờ khách phản hồi</option>
                    <option value="RESOLVED">✅ Đã giải quyết</option>
                    <option value="CLOSED">🔒 Đã đóng</option>
                  </select>
                  <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                {/* Priority Dropdown */}
                <div className="relative">
                  <select
                    value={ticket.priority || 'P3'}
                    disabled={updateTicketMutation.isPending}
                    onChange={(e) => updateTicketMutation.mutate({ priority: e.target.value })}
                    className="text-xs font-semibold px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer transition-all pr-7 appearance-none"
                    title="Thay đổi mức độ ưu tiên"
                  >
                    <option value="P1">🔴 P1 - Khẩn cấp</option>
                    <option value="P2">🟠 P2 - Cao</option>
                    <option value="P3">🔵 P3 - Trung bình</option>
                    <option value="P4">⚪ P4 - Thấp</option>
                  </select>
                  <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                {/* Category Dropdown */}
                <div className="relative hidden md:block">
                  <select
                    value={ticket.category_id || 'UNCATEGORIZED'}
                    disabled={updateTicketMutation.isPending}
                    onChange={(e) => updateTicketMutation.mutate({ category_id: e.target.value })}
                    className="text-xs font-semibold px-2.5 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer transition-all pr-7 appearance-none max-w-[150px] truncate"
                    title="Thay đổi danh mục"
                  >
                    <option value="ACCOUNT_AUTH">Tài khoản & Xác thực</option>
                    <option value="SOFTWARE_BUG">Bug Phần mềm</option>
                    <option value="NETWORK_INFRA">Hạ tầng Mạng</option>
                    <option value="ACCESS_RESOURCE">Cấp quyền & Tài nguyên</option>
                    <option value="DEVICE">Thiết bị & Máy in</option>
                    <option value="TECH_GUIDE">Hướng dẫn Kỹ thuật</option>
                    <option value="UNCATEGORIZED">Chưa phân loại</option>
                  </select>
                  <ChevronDown className="w-3 h-3 text-slate-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                {/* Compact SLA Badge */}
                <div 
                  className={`hidden lg:inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg border font-medium ${responseSla.color}`}
                  title={`Hạn phản hồi: ${ticket.first_response_due_at ? formatTicketDate(ticket.first_response_due_at) : 'Trong 4h'} | ${responseSla.detail}`}
                >
                  <Clock className="w-3 h-3" />
                  <span>{responseSla.badge}: {responseSla.detail}</span>
                </div>

                {/* AI Re-Triage */}
                <button 
                  onClick={() => classifyMutation.mutate()}
                  disabled={classifyMutation.isPending}
                  className="hidden xl:inline-flex items-center gap-1 px-2.5 py-1.5 bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-700 rounded-lg text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
                  title="AI Triage phân tích lại"
                >
                  <Sparkles className={`w-3.5 h-3.5 text-purple-600 ${classifyMutation.isPending ? 'animate-spin' : ''}`} />
                  <span>AI Triage</span>
                </button>
              </>
            )}

            {/* Close / Reopen Ticket Button */}
            <button 
              onClick={handleCloseTicket}
              disabled={updateTicketMutation.isPending}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-2xs cursor-pointer disabled:opacity-50 ${
                isTicketClosed
                  ? 'bg-slate-800 hover:bg-slate-900 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {isTicketClosed ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5" /> 
                  <span>Mở lại</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" /> 
                  <span>Đóng Ticket</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Global Alert Banners */}
        {successNotice && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-6 py-2 flex items-center justify-between text-xs font-semibold text-emerald-800 shrink-0 animate-in slide-in-from-top duration-150">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{successNotice}</span>
            </div>
            <button onClick={() => setSuccessNotice(null)} className="text-emerald-600 hover:text-emerald-800 p-1">✕</button>
          </div>
        )}

        {errorNotice && (
          <div className="bg-rose-50 border-b border-rose-200 px-6 py-2 flex items-center justify-between text-xs font-semibold text-rose-800 shrink-0 animate-in slide-in-from-top duration-150">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600" />
              <span>{errorNotice}</span>
            </div>
            <button onClick={() => setErrorNotice(null)} className="text-rose-600 hover:text-rose-800 p-1">✕</button>
          </div>
        )}

        {/* FULL-WIDTH CONVERSATION STREAM + DOCKED EXPANDABLE COMPOSER (Không còn cột phải chiếm chỗ) */}
        <div className="flex-1 flex flex-col h-full overflow-hidden">
          
          {/* Scrollable Conversation Stream */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-8 lg:px-12 py-5 space-y-4 max-w-6xl mx-auto w-full">
            
            {/* AI Triage Banner (nếu đang chạy) */}
            {classifyMutation.isSuccess && classifyMutation.data && (
              <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/80 flex flex-col sm:flex-row items-start gap-4 shadow-sm animate-in fade-in duration-150">
                <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl shrink-0">
                  <Sparkles className="w-5 h-5" />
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
                  
                  <p className="text-xs sm:text-sm mt-1 text-slate-700 leading-relaxed">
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
              <div className="bg-indigo-50/70 border border-indigo-200/80 rounded-2xl p-4 shadow-sm animate-in fade-in duration-150 relative">
                <button 
                  onClick={() => summarizeMutation.reset()}
                  className="absolute top-3 right-3 text-slate-400 hover:text-slate-600 p-1"
                  title="Đóng tóm tắt"
                >
                  <X className="w-4 h-4" />
                </button>
                <h4 className="font-bold text-slate-900 flex items-center gap-2 mb-2 text-xs uppercase tracking-wide">
                  <Bot className="w-4 h-4 text-indigo-600" /> Tóm tắt lịch sử hỗ trợ bằng AI
                </h4>
                <div className="bg-white p-4 rounded-xl border border-indigo-100 shadow-2xs text-xs text-slate-700 leading-relaxed">
                  <MarkdownView content={summarizeMutation.data.summary} />
                </div>
              </div>
            )}

            {/* Collapsible Original Request Card (Có nút thu gọn để dành toàn bộ không gian cho tin nhắn) */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden transition-all">
              <div className="px-5 py-3 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden shadow-2xs ring-2 ring-indigo-100">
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
                      <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full">
                        Người tạo yêu cầu
                      </span>
                      <span className="text-[11px] text-slate-400 hidden sm:inline">
                        • Đã gửi lúc: {formatTicketDate(ticket.created_at)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-md border border-slate-200">
                    {getCategoryLabel(ticket)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsDescriptionCollapsed(!isDescriptionCollapsed)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer"
                    title={isDescriptionCollapsed ? "Mở rộng mô tả yêu cầu" : "Thu gọn mô tả để đọc tin nhắn"}
                  >
                    {isDescriptionCollapsed ? (
                      <>
                        <ChevronDown className="w-3.5 h-3.5" />
                        <span>Mở rộng mô tả</span>
                      </>
                    ) : (
                      <>
                        <ChevronUp className="w-3.5 h-3.5" />
                        <span>Thu gọn</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {!isDescriptionCollapsed && (
                <div className="p-5 space-y-3 animate-in fade-in duration-150">
                  <div className="text-sm text-slate-800 leading-relaxed font-normal">
                    <MarkdownView content={ticket.description || 'Không có mô tả chi tiết.'} />
                  </div>

                  {/* Quote Action for staff */}
                  {currentUser?.id !== ticket.requester_id && (
                    <div className="pt-2 border-t border-slate-100 flex justify-end">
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
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 border border-slate-200 hover:border-indigo-200 text-xs font-semibold transition-all cursor-pointer"
                      >
                        <Quote className="w-3.5 h-3.5" />
                        <span>Trích dẫn yêu cầu này</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Conversation Header */}
            <div className="flex items-center justify-between px-1 pt-1">
              <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2 uppercase tracking-wider">
                <MessageSquare className="w-4 h-4 text-indigo-600" /> 
                Lịch sử trao đổi & Phản hồi ({comments.length})
              </h3>
            </div>

            {/* Comments Feed List */}
            {comments.length === 0 ? (
              <div className="p-8 text-center bg-white rounded-2xl border border-dashed border-slate-200 text-slate-400 space-y-1">
                <p className="text-xs font-semibold">Chưa có phản hồi nào được ghi nhận</p>
                <p className="text-[11px] text-slate-400">Hãy nhập nội dung bên dưới để trao đổi với khách hàng.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {comments.map((cmt, idx) => {
                  const isStaff = cmt.user_role === 'ADMIN' || cmt.user_role === 'AGENT' || cmt.user_name?.includes('Admin') || cmt.user_name === 'System Administrator';
                  const isOwnMessage = currentUser?.id === cmt.user_id || (currentUser?.full_name && cmt.user_name === currentUser.full_name);
                  const { replyAuthor, replySnippet, cleanContent } = parseCommentContent(cmt.content);

                  return (
                    <div 
                      key={cmt.id || idx}
                      className={`rounded-2xl border transition-all overflow-hidden ${
                        cmt.is_internal 
                          ? 'bg-amber-50/40 border-amber-200/90 shadow-2xs' 
                          : isStaff 
                            ? 'bg-white border-indigo-100 shadow-2xs ring-1 ring-indigo-50' 
                            : 'bg-white border-slate-200 shadow-2xs'
                      }`}
                    >
                      {/* Comment Header */}
                      <div className={`px-5 py-3 border-b flex items-center justify-between flex-wrap gap-2 ${
                        cmt.is_internal 
                          ? 'bg-amber-100/50 border-amber-200/80 text-amber-900' 
                          : isStaff 
                            ? 'bg-indigo-50/40 border-slate-100 text-slate-900' 
                            : 'bg-slate-50/80 border-slate-100 text-slate-900'
                      }`}>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-700 text-white flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden shadow-2xs">
                            <img 
                              src={getUserAvatar(cmt.user_name, cmt.user_id)} 
                              alt={cmt.user_name || 'User'}
                              className="w-full h-full object-cover"
                              onError={(e) => { e.currentTarget.style.display = 'none'; }}
                            />
                            <span>{(cmt.user_name || 'U')[0].toUpperCase()}</span>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-sm text-slate-900">
                              {cmt.user_name || (isStaff ? 'Đội ngũ Hỗ trợ' : 'Khách hàng')}
                            </span>

                            {isStaff ? (
                              <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                                <ShieldCheck className="w-3 h-3 text-indigo-600" /> Đội ngũ Hỗ trợ
                              </span>
                            ) : (
                              <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-full">
                                Khách hàng
                              </span>
                            )}

                            {isOwnMessage && (
                              <span className="text-[10px] font-semibold text-slate-500 bg-slate-200/70 px-1.5 py-0.2 rounded-md">
                                (Bạn)
                              </span>
                            )}

                            {cmt.is_internal && (
                              <span className="text-[10px] font-bold text-amber-800 bg-amber-200/80 border border-amber-300 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                                <Lock className="w-3 h-3" /> Ghi chú nội bộ
                              </span>
                            )}

                            {cmt.is_ai_generated && (
                              <span className="text-[10px] font-semibold text-purple-700 bg-purple-100 border border-purple-200 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                                <Sparkles className="w-3 h-3 text-purple-600" /> AI Draft
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-[11px] text-slate-400">
                          <span>{formatTicketDate(cmt.created_at)}</span>
                          <span className="font-mono text-slate-300">#{idx + 1}</span>
                        </div>
                      </div>

                      {/* Comment Body */}
                      <div className="p-5 space-y-3">
                        {/* Quoted Preview */}
                        {replyAuthor && (
                          <div className="p-2.5 bg-slate-50 border-l-4 border-indigo-400 rounded-r-xl text-xs text-slate-600 italic">
                            <span className="font-semibold text-indigo-700 not-italic">@{replyAuthor}:</span> {replySnippet}...
                          </div>
                        )}

                        <div className="text-sm text-slate-800 leading-relaxed font-normal">
                          <MarkdownView content={cleanContent} />
                        </div>

                        {/* Footer Actions */}
                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between flex-wrap gap-2 text-xs">
                          {isStaff && isRequester ? (
                            <div className="flex items-center gap-1 text-slate-500">
                              <span className="text-[11px]">Đánh giá:</span>
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() => handleRateComment(cmt.id, star)}
                                  className="p-1 hover:scale-110 transition-transform cursor-pointer"
                                >
                                  <Star 
                                    className={`w-3.5 h-3.5 ${
                                      (commentRatings[cmt.id] || 0) >= star
                                        ? 'text-amber-400 fill-amber-400'
                                        : 'text-slate-300 hover:text-amber-300'
                                    }`} 
                                  />
                                </button>
                              ))}
                            </div>
                          ) : (
                            <div></div>
                          )}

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

          {/* DOCKED EXPANDABLE COMPOSER (Tự động co giãn & có thể mở rộng toàn bộ tin nhắn) */}
          <div className={`shrink-0 bg-white border-t border-slate-200 shadow-md transition-all ${
            isExpandedComposer ? 'fixed inset-x-0 bottom-0 top-16 z-40 p-6 flex flex-col bg-white' : ''
          }`}>
            
            <div className={`max-w-6xl mx-auto w-full ${isExpandedComposer ? 'flex-1 flex flex-col h-full' : ''}`}>
              
              {/* Header Toolbar: Tabs + AI Quick Tools + Templates + Expand toggle */}
              <div className="px-4 sm:px-6 py-2.5 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between flex-wrap gap-2 rounded-t-xl">
                {!isRequester ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsInternalNote(false)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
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
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                        isInternalNote 
                          ? 'bg-amber-600 text-white shadow-2xs' 
                          : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                      }`}
                    >
                      <Lock className="w-3.5 h-3.5" /> Ghi chú nội bộ
                    </button>

                    {/* Quick Templates Dropdown */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setShowTemplatesDropdown(!showTemplatesDropdown)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Zap className="w-3 h-3 text-amber-500" />
                        <span>Mẫu nhanh</span>
                        <ChevronDown className="w-3 h-3 text-slate-400" />
                      </button>

                      {showTemplatesDropdown && (
                        <div className="absolute left-0 bottom-full mb-1 w-72 bg-white rounded-xl shadow-lg border border-slate-200 p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                          <div className="text-[11px] font-bold text-slate-400 px-2 py-1 uppercase tracking-wider">
                            Chọn mẫu câu phản hồi
                          </div>
                          {QUICK_TEMPLATES.map((tmpl, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => {
                                setReplyText(tmpl.text);
                                if (tmpl.title.includes('Ghi chú')) setIsInternalNote(true);
                                setShowTemplatesDropdown(false);
                                setTimeout(() => replyTextareaRef.current?.focus(), 100);
                              }}
                              className="w-full text-left px-2.5 py-2 hover:bg-indigo-50 hover:text-indigo-700 rounded-lg text-xs text-slate-700 transition-colors flex flex-col gap-0.5 cursor-pointer"
                            >
                              <span className="font-semibold">{tmpl.title}</span>
                              <span className="text-[11px] text-slate-400 truncate">{tmpl.text.slice(0, 45)}...</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4 text-indigo-600" /> Nhập tin nhắn phản hồi
                    </span>
                  </div>
                )}

                {/* AI Assistant & Expand/Contract Tools */}
                <div className="flex items-center gap-2">
                  {!isRequester && (
                    <>
                      <button 
                        type="button"
                        onClick={() => suggestMutation.mutate()}
                        disabled={suggestMutation.isPending}
                        className="text-xs font-semibold px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-lg transition-all inline-flex items-center gap-1.5 shadow-2xs cursor-pointer disabled:opacity-50"
                        title="AI Copilot tự động gợi ý câu trả lời nháp từ cơ sở tri thức"
                      >
                        <Sparkles className={`w-3.5 h-3.5 text-indigo-600 ${suggestMutation.isPending ? 'animate-spin' : ''}`} />
                        <span>{suggestMutation.isPending ? 'AI đang soạn...' : 'Gợi ý AI'}</span>
                      </button>
                      <button 
                        type="button"
                        onClick={() => summarizeMutation.mutate()}
                        disabled={summarizeMutation.isPending}
                        className="text-xs font-semibold px-2.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg transition-all inline-flex items-center gap-1.5 shadow-2xs cursor-pointer disabled:opacity-50"
                        title="Tóm tắt ngắn gọn lịch sử trao đổi"
                      >
                        <Bot className={`w-3.5 h-3.5 text-slate-600 ${summarizeMutation.isPending ? 'animate-bounce' : ''}`} />
                        <span>Tóm tắt</span>
                      </button>
                    </>
                  )}

                  {/* Toggle Fullscreen / Expand Composer */}
                  <button
                    type="button"
                    onClick={() => setIsExpandedComposer(!isExpandedComposer)}
                    className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer"
                    title={isExpandedComposer ? "Thu nhỏ ô soạn thảo" : "Mở rộng tối đa ô soạn thảo"}
                  >
                    {isExpandedComposer ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Active Quoted Banner */}
              {replyingTo && (
                <div className="mx-4 sm:mx-6 mt-2.5 p-2 bg-indigo-50/80 border border-indigo-200 rounded-xl flex items-center justify-between gap-2 text-xs text-indigo-950 animate-in fade-in duration-150">
                  <div className="flex items-center gap-2 min-w-0">
                    <Quote className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                    <div className="truncate text-xs">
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
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Form Textarea - Auto-resizing + Manual resize-y (Không còn bị cụt khi tin nhắn dài!) */}
              <form onSubmit={handleSendReply} className={`p-4 sm:p-5 space-y-3 ${isExpandedComposer ? 'flex-1 flex flex-col' : ''}`}>
                <textarea 
                  ref={replyTextareaRef}
                  required
                  rows={isExpandedComposer ? 16 : 3}
                  onKeyDown={handleKeyDown}
                  className={`w-full resize-y border rounded-xl p-3.5 text-sm font-normal focus:outline-none transition-all leading-relaxed ${
                    isExpandedComposer ? 'flex-1 h-full' : 'min-h-[84px] max-h-[360px]'
                  } ${
                    isInternalNote 
                      ? 'border-amber-300 bg-amber-50/40 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-900 placeholder-amber-500/70' 
                      : 'border-slate-200 bg-slate-50/40 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-900 placeholder-slate-400'
                  }`}
                  placeholder={
                    isInternalNote 
                      ? "🔒 Nhập ghi chú nội bộ (Chỉ nhân viên & quản trị viên mới nhìn thấy)..."
                      : isRequester
                        ? "Nhập nội dung phản hồi hoặc thông tin bổ sung cho kỹ thuật viên..."
                        : "Nhập nội dung phản hồi gửi trực tiếp cho khách hàng (ô soạn tự động mở rộng theo độ dài tin nhắn)..."
                  }
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                />

                <div className="flex items-center justify-between flex-wrap gap-2 pt-1 shrink-0">
                  <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <span>Phím tắt</span>
                    <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-[10px] font-mono text-slate-600">Ctrl</kbd>
                    <span>+</span>
                    <kbd className="px-1.5 py-0.5 bg-slate-100 border border-slate-200 rounded text-[10px] font-mono text-slate-600">Enter</kbd>
                    <span>để gửi nhanh • Kéo góc dưới ô nhập để mở rộng thêm</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {replyText.trim() && (
                      <button
                        type="button"
                        onClick={() => setReplyText('')}
                        className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
                      >
                        Xóa nháp
                      </button>
                    )}

                    <button
                      type="submit"
                      disabled={!replyText.trim() || addCommentMutation.isPending}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold shadow-2xs transition-all cursor-pointer disabled:opacity-50 ${
                        isInternalNote
                          ? 'bg-amber-600 hover:bg-amber-700 text-white'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                      }`}
                    >
                      {addCommentMutation.isPending ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Đang gửi...</span>
                        </>
                      ) : (
                        <>
                          <span>{isInternalNote ? 'Lưu ghi chú' : 'Gửi phản hồi'}</span>
                          <Send className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>

            </div>

          </div>

        </div>

      </div>
    </Layout>
  );
};

export default TicketDetailPage;
