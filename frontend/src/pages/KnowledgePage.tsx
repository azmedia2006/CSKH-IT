import { useQuery } from '@tanstack/react-query';
import { knowledgeApi } from '../services/knowledgeApi';
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Layout } from '../components/Layout';
import { 
  BookOpen, Search, Sparkles, HelpCircle, 
  ChevronRight, Bot, ArrowRight, Printer,
  Shield, Cpu, Wifi, Lock, X, Check, ThumbsUp, ThumbsDown, Copy,
  Plus, Trash2, ChevronDown, ChevronUp, FileText, CheckCircle2, MessageCircleQuestion
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { MarkdownView } from '../components/MarkdownView';

interface Article {
  id: number | string;
  category: string;
  categoryLabel: string;
  title: string;
  desc: string;
  views: string;
  time: string;
  badge?: string;
  content: string;
  steps: string[];
  isCustom?: boolean;
}

interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

const DEFAULT_ARTICLES: Article[] = [
  {
    id: 1,
    category: 'DEVICE',
    categoryLabel: 'Thiết bị & Máy in',
    title: 'Hướng dẫn cài đặt Driver máy in văn phòng và kết nối qua mạng IP nội bộ',
    desc: 'Các bước thêm máy in Canon / HP / Ricoh trên Windows 10/11 và macOS mà không cần đĩa cài.',
    views: '3.1k lượt xem',
    time: 'Cập nhật 1 ngày trước',
    badge: 'Phổ biến',
    content: 'Tất cả các tầng văn phòng đều được trang bị máy in mạng đa năng. Nhân viên có thể tự cài đặt theo địa chỉ IP máy in của tầng mình.',
    steps: [
      'Vào Settings > Devices > Printers & Scanners > Chọn "Add a printer or scanner".',
      'Chọn "The printer that I want isn\'t listed" > Chọn "Add a printer using an IP address or hostname".',
      'Nhập IP máy in (địa chỉ IP được dán trực tiếp trên thân máy in tại tầng của bạn).',
      'Chọn Driver phù hợp (Canon Generic Plus UFR II hoặc HP Universal Print Driver) và in trang kiểm tra (Print Test Page).'
    ]
  },
  {
    id: 2,
    category: 'DEVICE',
    categoryLabel: 'Thiết bị & Máy in',
    title: 'Xử lý lỗi máy in báo Offline hoặc kẹt giấy (Paper Jam)',
    desc: 'Cách reset dịch vụ Print Spooler và kiểm tra khay giấy an toàn.',
    views: '1.5k lượt xem',
    time: 'Cập nhật 4 ngày trước',
    badge: 'Khắc phục nhanh',
    content: 'Lỗi máy in báo Offline thường xảy ra khi hàng đợi in bị treo hoặc khay giấy bị lệch cảm biến.',
    steps: [
      'Mở Run (Win + R), gõ services.msc, tìm dịch vụ "Print Spooler" > Chọn "Restart".',
      'Kiểm tra khay giấy số 1 và 2 xem giấy có bị nhăn hoặc đặt quá nhiều không.',
      'Nếu máy in báo lỗi kẹt giấy, mở nắp hông theo chiều mũi tên, nhẹ nhàng rút giấy kẹt theo chiều quay của trục cuốn (không giật mạnh).',
      'Đóng chặt nắp máy in và in lại tài liệu.'
    ]
  },
  {
    id: 3,
    category: 'AUTH',
    categoryLabel: 'Tài khoản & Xác thực',
    title: 'Hướng dẫn khôi phục mật khẩu tài khoản nội bộ (SSO)',
    desc: 'Các bước reset mật khẩu qua email công ty và kích hoạt lại ứng dụng xác thực.',
    views: '1.2k lượt xem',
    time: 'Cập nhật 2 ngày trước',
    badge: 'Phổ biến',
    content: 'Để bảo vệ an toàn thông tin theo chuẩn bảo mật doanh nghiệp, mật khẩu tài khoản SSO cần được cập nhật định kỳ mỗi 90 ngày.',
    steps: [
      'Truy cập cổng đăng nhập nội bộ tại cổng đăng nhập tài khoản của doanh nghiệp và nhấn vào "Quên mật khẩu".',
      'Nhập địa chỉ email công vụ của bạn để nhận mã OTP xác thực khôi phục qua email.',
      'Nhập mã OTP 6 số và thiết lập mật khẩu mới (tối thiểu 8 ký tự, gồm chữ hoa, số và ký tự đặc biệt).',
      'Đăng nhập lại trên các ứng dụng liên kết (Outlook, Slack, VPN) với mật khẩu mới.'
    ]
  },
  {
    id: 4,
    category: 'NETWORK',
    categoryLabel: 'Mạng & VPN',
    title: 'Cách kết nối OpenVPN khi làm việc từ xa (Work from Home)',
    desc: 'Cài đặt cấu hình file .ovpn, xác thực OTP và xử lý lỗi không truy cập được server nội bộ.',
    views: '2.5k lượt xem',
    time: 'Cập nhật 1 tuần trước',
    badge: 'Quan trọng',
    content: 'Tất cả nhân viên làm việc từ xa (WFH) bắt buộc phải bật OpenVPN trước khi truy cập tài nguyên cơ sở dữ liệu nội bộ.',
    steps: [
      'Tải ứng dụng OpenVPN Client phiên bản tương thích với hệ điều hành của bạn.',
      'Nhập file cấu hình vpn-company-profile.ovpn được cấp bởi phòng IT.',
      'Nhập tài khoản đăng nhập và mã Authenticator OTP khi kết nối.',
      'Kiểm tra địa chỉ IP nội bộ đã được cấp thành công theo hướng dẫn cấp phát bảo mật của phòng IT.'
    ]
  },
  {
    id: 5,
    category: 'SECURITY',
    categoryLabel: 'Bảo mật & 2FA',
    title: 'Kích hoạt xác thực 2 yếu tố (2FA) bằng Google Authenticator',
    desc: 'Bảo mật tài khoản với 2FA và lưu trữ mã khôi phục dự phòng.',
    views: '890 lượt xem',
    time: 'Cập nhật 3 ngày trước',
    badge: 'Bảo mật',
    content: 'Bảo mật 2 lớp (2FA) giúp ngăn ngừa 99.9% nguy cơ bị chiếm đoạt tài khoản ngay cả khi mật khẩu bị lộ.',
    steps: [
      'Tải ứng dụng Google Authenticator hoặc Microsoft Authenticator trên điện thoại.',
      'Vào mục Hồ sơ cá nhân > Bảo mật > Bật xác thực 2 bước.',
      'Dùng ứng dụng quét mã QR trên màn hình.',
      'Lưu lại 5 mã số dự phòng (Backup codes) vào nơi an toàn đề phòng mất thiết bị.'
    ]
  },
  {
    id: 6,
    category: 'SOFTWARE',
    categoryLabel: 'Phần mềm & Cấp quyền',
    title: 'Quy trình xin cấp bản quyền phần mềm Microsoft 365 & JetBrains',
    desc: 'Hướng dẫn gửi ticket yêu cầu cấp key và thời gian phê duyệt tiêu chuẩn của IT Helpdesk.',
    views: '640 lượt xem',
    time: 'Cập nhật 5 ngày trước',
    badge: 'Bản quyền',
    content: 'Công ty cung cấp bản quyền phần mềm cho toàn bộ nhân sự chính thức phục vụ công việc chuyên môn.',
    steps: [
      'Vào mục "Tạo Ticket" trên ServiceDesk, chọn danh mục "Phần mềm & Cấp quyền".',
      'Chọn loại phần mềm cần cấp (Microsoft 365 E5, JetBrains All Products, Figma Pro).',
      'Đính kèm sự phê duyệt (Approval) của Trưởng bộ phận.',
      'IT Support sẽ cấp tài khoản và gửi thông tin kích hoạt trong vòng 4 giờ làm việc.'
    ]
  },
  {
    id: 7,
    category: 'NETWORK',
    categoryLabel: 'Mạng & VPN',
    title: 'Khắc phục sự cố mạng Wifi nội bộ chập chờn hoặc không nhận IP',
    desc: 'Các lệnh giải phóng IP (ipconfig /release) và flush DNS trên máy trạm Windows / macOS.',
    views: '1.8k lượt xem',
    time: 'Cập nhật 2 tuần trước',
    content: 'Sự cố kết nối Wifi nội bộ thường do xung đột IP cục bộ hoặc cache DNS cũ.',
    steps: [
      'Tắt Wifi trên thiết bị, chờ 5 giây rồi bật lại và chọn mạng "Company-Secure-5G".',
      'Trên Windows, mở Terminal gõ: ipconfig /flushdns rồi ipconfig /renew.',
      'Trên macOS, mở Terminal gõ: sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder.',
      'Nếu vẫn không nhận IP, khởi động lại máy hoặc liên hệ kỹ thuật IT tầng.'
    ]
  },
  {
    id: 8,
    category: 'SOFTWARE',
    categoryLabel: 'Phần mềm & Cấp quyền',
    title: 'Cài đặt và cấu hình chứng chỉ bảo mật SSL nội bộ trên trình duyệt',
    desc: 'Tải file .crt và cài đặt vào Trusted Root Certification Authorities.',
    views: '410 lượt xem',
    time: 'Cập nhật 1 tháng trước',
    content: 'Để tránh thông báo lỗi bảo mật "Your connection is not private" khi vào các trang nội bộ (*.internal.company.vn).',
    steps: [
      'Tải chứng chỉ gốc CompanyRootCA.crt từ cổng tài nguyên nội bộ.',
      'Nhấp đúp chuột vào file certificate > chọn "Install Certificate".',
      'Chọn lưu trữ tại: "Trusted Root Certification Authorities".',
      'Khởi động lại trình duyệt Chrome hoặc Edge để áp dụng chứng chỉ.'
    ]
  }
];

export const KnowledgePage = () => {
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [aiQuestion, setAiQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [isAskingAi, setIsAskingAi] = useState(false);
  const [readingArticle, setReadingArticle] = useState<Article | null>(null);
  const [copied, setCopied] = useState(false);
  const [feedbackGiven, setFeedbackGiven] = useState<'yes' | 'no' | null>(null);

  // Custom Articles State & Storage
  const [customArticles, setCustomArticles] = useState<Article[]>(() => {
    const saved = localStorage.getItem('custom_knowledge_articles');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  // Modal State for adding new article
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('DEVICE');
  const [newDesc, setNewDesc] = useState('');
  const [newBadge, setNewBadge] = useState('Hướng dẫn');
  const [newContent, setNewContent] = useState('');
  const [stepInputs, setStepInputs] = useState<string[]>(['', '']);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const categories = [
    { id: 'ALL', label: 'Tất cả chủ đề', icon: BookOpen },
    { id: 'DEVICE', label: 'Thiết bị & Máy in', icon: Printer },
    { id: 'AUTH', label: 'Tài khoản & Xác thực', icon: Lock },
    { id: 'NETWORK', label: 'Mạng & VPN', icon: Wifi },
    { id: 'SOFTWARE', label: 'Phần mềm & Cấp quyền', icon: Cpu },
    { id: 'SECURITY', label: 'Bảo mật & 2FA', icon: Shield },
  ];

  const { data: serverArticles } = useQuery({
    queryKey: ['knowledgeArticles'],
    queryFn: knowledgeApi.getArticles,
  });
  const baseArticles = serverArticles && serverArticles.length > 0 ? serverArticles : DEFAULT_ARTICLES;
  const allArticles: Article[] = [...customArticles, ...baseArticles];

  const handleAskAi = (e: React.FormEvent) => {
    e.preventDefault();
    const query = aiQuestion.trim() || searchQuery.trim();
    if (!query) return;

    setIsAskingAi(true);
    setAiAnswer(null);

    // Simulate RAG AI Instant Answer
    setTimeout(() => {
      setIsAskingAi(false);
      setAiAnswer(
        `Dựa trên tài liệu kho tri thức IT Helpdesk, để xử lý vấn đề "${query}":\n\n` +
        `1. Kiểm tra thiết bị, dây cáp kết nối và đường truyền mạng nội bộ/VPN.\n` +
        `2. Thực hiện theo các bước chuẩn trong tài liệu hướng dẫn tương ứng bên dưới.\n` +
        `3. Nếu sự cố vẫn tiếp diễn, bạn có thể tạo Ticket để đội ngũ IT Helpdesk hỗ trợ trực tiếp theo cam kết SLA.`
      );
    }, 600);
  };

  const filteredArticles = allArticles.filter(art => {
    const matchesCat = selectedCategory === 'ALL' || art.category === selectedCategory;
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = !query || 
                          art.title.toLowerCase().includes(query) || 
                          art.desc.toLowerCase().includes(query) ||
                          art.content.toLowerCase().includes(query);
    return matchesCat && matchesSearch;
  });

  const handleCopyContent = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddStep = () => {
    setStepInputs(prev => [...prev, '']);
  };

  const handleStepChange = (index: number, val: string) => {
    setStepInputs(prev => {
      const next = [...prev];
      next[index] = val;
      return next;
    });
  };

  const handleRemoveStep = (index: number) => {
    if (stepInputs.length <= 1) return;
    setStepInputs(prev => prev.filter((_, i) => i !== index));
  };

  const handleCreateArticleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDesc.trim()) return;

    const catObj = categories.find(c => c.id === newCategory) || categories[1];
    const validSteps = stepInputs.filter(s => s.trim().length > 0);

    const newArticle: Article = {
      id: `custom-${Date.now()}`,
      category: newCategory,
      categoryLabel: catObj.label,
      title: newTitle.trim(),
      desc: newDesc.trim(),
      views: '1 lượt xem',
      time: 'Vừa xong',
      badge: newBadge.trim() || 'Mới tạo',
      content: newContent.trim() || newDesc.trim(),
      steps: validSteps.length > 0 ? validSteps : ['Liên hệ trực tiếp IT Helpdesk để được hướng dẫn chi tiết.'],
      isCustom: true
    };

    const updated = [newArticle, ...customArticles];
    setCustomArticles(updated);
    localStorage.setItem('custom_knowledge_articles', JSON.stringify(updated));

    // Reset Form & Close Modal
    setNewTitle('');
    setNewDesc('');
    setNewContent('');
    setStepInputs(['', '']);
    setShowAddModal(false);

    setToastMessage('Đã thêm bài viết mới vào Kho tri thức thành công!');
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleDeleteArticle = (articleId: number | string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Bạn có chắc chắn muốn xóa bài viết này khỏi Kho tri thức?')) return;

    const updated = customArticles.filter(a => a.id !== articleId);
    setCustomArticles(updated);
    localStorage.setItem('custom_knowledge_articles', JSON.stringify(updated));

    if (readingArticle && readingArticle.id === articleId) {
      setReadingArticle(null);
    }
    setToastMessage('Đã xóa bài viết khỏi Kho tri thức.');
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <Layout>
      <div className="w-full p-6 md:p-8 space-y-6 animate-in fade-in duration-200">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" />
              Kho tri thức & FAQ
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Tra cứu tài liệu kỹ thuật, hướng dẫn giải quyết sự cố và trợ lý AI giải đáp tức thì.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white hover:bg-slate-50 text-indigo-600 border border-indigo-200 shadow-2xs transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-indigo-600" />
              <span>Thêm bài viết mới</span>
            </button>

            <Link
              to="/tickets/new"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xs transition-all shrink-0"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Tạo Ticket hỗ trợ</span>
            </Link>
          </div>
        </div>

        {/* Toast Alert */}
        {toastMessage && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs text-emerald-800 font-semibold animate-in slide-in-from-top duration-200 shadow-2xs">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>{toastMessage}</span>
            </div>
            <button onClick={() => setToastMessage(null)} className="text-emerald-600 hover:text-emerald-800 p-1">✕</button>
          </div>
        )}

        {/* Search & AI Query Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
          <form onSubmit={handleAskAi} className="flex flex-col sm:flex-row items-center gap-2.5">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Tìm kiếm tài liệu hoặc hỏi AI (vd: Cài máy in, Cấu hình VPN, Quên mật khẩu)..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setAiQuestion(e.target.value);
                }}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500 transition-all font-normal"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setAiQuestion('');
                    setAiAnswer(null);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              type="submit"
              disabled={isAskingAi || !searchQuery.trim()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-2xs transition-all cursor-pointer disabled:opacity-50 shrink-0"
            >
              {isAskingAi ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>Hỏi Trợ lý AI</span>
            </button>
          </form>

          {/* AI Instant Answer Banner */}
          {aiAnswer && (
            <div className="mt-4 p-4 rounded-xl border border-indigo-200 bg-indigo-50/70 animate-in slide-in-from-top-2 duration-150 shadow-2xs">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-indigo-600 text-white shrink-0 mt-0.5 shadow-2xs">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <span>Phản hồi từ AI ServiceDesk Copilot</span>
                      <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-full border border-indigo-200">
                        RAG Knowledge
                      </span>
                    </p>
                    <button
                      type="button"
                      onClick={() => setAiAnswer(null)}
                      className="text-slate-400 hover:text-slate-600 p-1"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed font-normal">
                    {aiAnswer}
                  </p>

                  <div className="pt-2 border-t border-indigo-100/80 flex items-center justify-between text-xs">
                    <span className="text-slate-500 text-[11px]">Chưa giải quyết được sự cố?</span>
                    <Link
                      to="/tickets/new"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      <span>Tạo ticket hỗ trợ kỹ thuật</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Category Pills Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-current" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Article Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredArticles.map((art) => (
            <div
              key={art.id}
              onClick={() => {
                setReadingArticle(art);
                setFeedbackGiven(null);
              }}
              className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all duration-200 group flex flex-col justify-between cursor-pointer shadow-2xs relative"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100">
                    {art.categoryLabel}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {art.badge && (
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                        {art.badge}
                      </span>
                    )}
                    {art.isCustom && (
                      <button
                        type="button"
                        onClick={(e) => handleDeleteArticle(art.id, e)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors"
                        title="Xóa bài viết tự tạo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2">
                  {art.title}
                </h3>

                <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed font-normal">
                  {art.desc}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                <span>{art.views}</span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 group-hover:translate-x-1 transition-transform">
                  <span>Xem hướng dẫn</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>

        {filteredArticles.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-8 space-y-3 shadow-2xs">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">Không tìm thấy tài liệu phù hợp</h3>
            <p className="text-xs text-slate-500">Thử tìm kiếm với từ khóa khác hoặc bấm nút "Thêm bài viết mới" bên trên.</p>
          </div>
        )}





        {/* Article Reader Modal using Portal */}
        {readingArticle && createPortal(
          <div className="fixed inset-0 z-[9999] bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 space-y-5 max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-150">
              {/* Modal Header */}
              <div className="flex items-start justify-between border-b border-slate-100 pb-3 gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                      {readingArticle.categoryLabel}
                    </span>
                    <span className="text-[11px] text-slate-400">{readingArticle.time}</span>
                  </div>
                  <h2 className="text-base font-bold text-slate-900 leading-snug">
                    {readingArticle.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setReadingArticle(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="overflow-y-auto pr-1 space-y-4 flex-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                  <MarkdownView content={readingArticle.content} />
                </div>

                <div className="space-y-2.5">
                  <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wider">
                    Các bước thực hiện chi tiết:
                  </h4>
                  <div className="space-y-2.5">
                    {readingArticle.steps.map((step, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
                        <span className="w-5 h-5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-200 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <p className="text-xs text-slate-800 leading-relaxed font-normal">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal Footer with Feedback & Copy */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
                <div className="flex items-center gap-2 text-slate-500">
                  <span className="text-[11px]">Tài liệu có hữu ích không?</span>
                  <button
                    type="button"
                    onClick={() => setFeedbackGiven('yes')}
                    className={`p-1.5 px-2.5 rounded-xl border transition-colors cursor-pointer flex items-center gap-1 text-[11px] ${
                      feedbackGiven === 'yes'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-300 font-semibold'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>Hữu ích</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFeedbackGiven('no')}
                    className={`p-1.5 px-2.5 rounded-xl border transition-colors cursor-pointer flex items-center gap-1 text-[11px] ${
                      feedbackGiven === 'no'
                        ? 'bg-rose-50 text-rose-700 border-rose-300 font-semibold'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <ThumbsDown className="w-3.5 h-3.5" />
                    <span>Chưa rõ</span>
                  </button>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={() => handleCopyContent(readingArticle.steps.join('\n'))}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
                    <span>{copied ? 'Đã sao chép' : 'Sao chép hướng dẫn'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setReadingArticle(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}

        {/* Create New Article Modal */}
        {showAddModal && createPortal(
          <div className="fixed inset-0 z-[9999] bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-xl w-full p-6 space-y-4 max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600">
                    <FileText className="w-4 h-4" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm">Thêm bài viết mới vào Kho tri thức</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateArticleSubmit} className="space-y-4 overflow-y-auto pr-1 flex-1">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-800">Tiêu đề bài viết *</label>
                  <input
                    required
                    type="text"
                    placeholder="Ví dụ: Hướng dẫn cài đặt Driver máy in màu..."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-800">Chủ đề / Danh mục</label>
                    <select
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500 cursor-pointer"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                    >
                      <option value="DEVICE">Thiết bị & Máy in</option>
                      <option value="AUTH">Tài khoản & Xác thực</option>
                      <option value="NETWORK">Mạng & VPN</option>
                      <option value="SOFTWARE">Phần mềm & Cấp quyền</option>
                      <option value="SECURITY">Bảo mật & 2FA</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-800">Huy hiệu hiển thị</label>
                    <input
                      type="text"
                      placeholder="Ví dụ: Quan trọng, Phổ biến, Mới..."
                      className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500"
                      value={newBadge}
                      onChange={(e) => setNewBadge(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-800">Tóm tắt ngắn gọn *</label>
                  <input
                    required
                    type="text"
                    placeholder="Mô tả ngắn gọn nội dung tài liệu..."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-800">Nội dung chi tiết giải thích</label>
                  <textarea
                    rows={3}
                    placeholder="Giải thích nguyên nhân hoặc lưu ý an toàn..."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500 resize-none"
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-800">Các bước thực hiện</label>
                    <button
                      type="button"
                      onClick={handleAddStep}
                      className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> Thêm bước
                    </button>
                  </div>

                  <div className="space-y-2">
                    {stepInputs.map((step, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-400 w-5 text-right">{idx + 1}.</span>
                        <input
                          type="text"
                          placeholder={`Nội dung bước ${idx + 1}...`}
                          className="flex-1 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500"
                          value={step}
                          onChange={(e) => handleStepChange(idx, e.target.value)}
                        />
                        {stepInputs.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveStep(idx)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded-lg"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xs cursor-pointer"
                  >
                    Lưu bài viết
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
      </div>
    </Layout>
  );
};

export default KnowledgePage;
