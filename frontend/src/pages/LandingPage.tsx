import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Bot, ShieldCheck, ArrowRight, Sparkles, Clock, 
  CheckCircle2, BookOpen, Layers, Users, Zap, ExternalLink,
  MessageSquare, Lock, BarChart3, HelpCircle, ChevronRight
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const token = localStorage.getItem('token');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Background Glow Accents */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl"></div>
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-emerald-600/15 rounded-full blur-3xl"></div>
      </div>

      {/* 1. TOP NAVBAR */}
      <header className="relative z-20 border-b border-slate-800/80 bg-slate-950/70 backdrop-blur-md sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/30 p-1.5 flex items-center justify-center group-hover:scale-105 transition-transform shadow-inner">
              <img src="/avatar/AI_support.png" alt="Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-white flex items-center gap-1.5">
                IT Service Desk <span className="text-[10px] bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 px-1.5 py-0.5 rounded font-mono">AI Engine</span>
              </span>
              <p className="text-[11px] text-slate-400">Hệ thống hỗ trợ khách hàng</p>
            </div>
          </Link>

          {/* Nav Links on Desktop */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-medium text-slate-300">
            <a href="#features" className="hover:text-white transition-colors">Tính năng chính</a>
            <a href="#workflow" className="hover:text-white transition-colors">Quy trình xử lý</a>
            <a href="#sla" className="hover:text-white transition-colors">Cam kết SLA</a>
            <a href="/api/v1/docs" target="_blank" rel="noreferrer" className="hover:text-white transition-colors flex items-center gap-1">
              API Docs <ExternalLink className="w-3 h-3 text-slate-500" />
            </a>
          </nav>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5">
            {token ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-all hover:scale-102"
              >
                <span>Vào bảng điều khiển</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-slate-300 hover:text-white rounded-lg text-xs font-semibold transition-colors hover:bg-slate-800/80"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold shadow-md shadow-indigo-600/30 transition-all hover:scale-102"
                >
                  <span>Đăng ký ngay</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative z-10 pt-16 pb-20 sm:pt-24 sm:pb-28 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-950/80 border border-indigo-500/40 text-indigo-300 text-xs font-medium shadow-inner animate-in fade-in slide-in-from-bottom-2 duration-300">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
            <span>Đề tài 10: Quản lý Hỗ trợ Khách hàng Tích hợp Trí tuệ Nhân tạo</span>
          </div>

          {/* Title */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight sm:leading-tight">
            Nền Tảng <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400">IT Service Desk</span> Thông Minh Hỗ Trợ Đa Kênh
          </h1>

          {/* Subtitle */}
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
            Hệ thống quản lý yêu cầu tự động phân loại sự cố bằng AI, đếm ngược cam kết SLA thời gian thực, gợi ý câu trả lời nháp và bảo vệ dữ liệu cá nhân (PII Masking).
          </p>

          {/* CTA Group */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold shadow-xl shadow-indigo-600/30 transition-all hover:scale-102"
            >
              <span>Trải nghiệm đăng nhập ngay</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700/80 rounded-xl text-sm font-semibold transition-all hover:border-slate-600"
            >
              <span>Đăng ký tài khoản khách</span>
            </Link>

            <a
              href="/api/v1/docs"
              target="_blank"
              rel="noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 text-slate-400 hover:text-slate-200 text-sm font-medium transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Swagger API Docs</span>
            </a>
          </div>

          {/* Quick Metrics */}
          <div className="pt-10 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto border-t border-slate-800/80 text-left">
            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60">
              <div className="text-2xl font-bold text-indigo-400 font-mono">100%</div>
              <div className="text-xs text-slate-400 mt-0.5">Tự động phân loại sự cố</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60">
              <div className="text-2xl font-bold text-purple-400 font-mono">&lt; 15 phút</div>
              <div className="text-xs text-slate-400 mt-0.5">SLA phản hồi khẩn cấp P1</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60">
              <div className="text-2xl font-bold text-emerald-400 font-mono">24/7</div>
              <div className="text-xs text-slate-400 mt-0.5">Trợ lý AI Copilot tức thì</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60">
              <div className="text-2xl font-bold text-amber-400 font-mono">PII Safe</div>
              <div className="text-xs text-slate-400 mt-0.5">Bảo vệ dữ liệu người dùng</div>
            </div>
          </div>

        </div>
      </section>

      {/* 3. CORE FEATURES SECTION */}
      <section id="features" className="relative z-10 py-16 bg-slate-900/50 border-y border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center space-y-3 max-w-3xl mx-auto">
            <h2 className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Tính năng nổi bật</h2>
            <p className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Tối ưu toàn diện chu trình tiếp nhận và xử lý Ticket
            </p>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
              Tích hợp công nghệ AI hàng đầu (Gemini, Groq, Cohere) giúp giảm thời gian chờ đợi của khách hàng và nâng cao hiệu suất làm việc của bộ phận kỹ thuật.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Feature 1 */}
            <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800/80 hover:border-indigo-500/40 transition-all group space-y-3.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-transform">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">AI Auto-Triage Phân Loại</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Tự động phân tích nội dung ticket để gắn thẻ danh mục chính xác (Hardware, VPN, Software, Account) và đề xuất mức ưu tiên P1 - P4 kèm điểm tự tin.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800/80 hover:border-indigo-500/40 transition-all group space-y-3.5">
              <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400 group-hover:scale-105 transition-transform">
                <Bot className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">AI Copilot Trả Lời & Tóm Tắt</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Tự động phác thảo câu trả lời nháp lịch sự cho nhân viên kiểm duyệt trước khi gửi, tóm tắt các cuộc trao đổi dài thành ý chính khi chuyển giao ca trực.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800/80 hover:border-indigo-500/40 transition-all group space-y-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Theo Dõi Cam Kết SLA</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Bộ đếm thời gian thực cho thời hạn phản hồi đầu tiên và thời hạn hoàn thành xử lý. Cảnh báo tự động khi ticket có nguy cơ vi phạm hợp đồng dịch vụ.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800/80 hover:border-indigo-500/40 transition-all group space-y-3.5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Bảo Vệ Quyền Riêng Tư (PII)</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Bộ lọc PII Masker quét và che giấu tự động số điện thoại, email, mật khẩu và số CCCD trước khi chuyển nội dung sang các mô hình AI ngôn ngữ lớn.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800/80 hover:border-indigo-500/40 transition-all group space-y-3.5">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Kho Tri Thức & RAG Vector</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Cơ sở dữ liệu pgvector lưu trữ các bài viết hướng dẫn kỹ thuật và FAQ, cho phép tìm kiếm ngữ nghĩa thông minh và bổ trợ ngữ cảnh chính xác cho AI.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800/80 hover:border-indigo-500/40 transition-all group space-y-3.5">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400 group-hover:scale-105 transition-transform">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Báo Cáo & Phân Quyền Đa Cấp</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Phân quyền chuyên biệt cho 4 vai trò: Admin, Team Lead, Support Agent và Khách hàng (Requester). Biểu đồ thống kê KPI trực quan theo ngày/tuần.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 4. WORKFLOW SECTION */}
      <section id="workflow" className="relative z-10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <h2 className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Quy trình vận hành</h2>
            <p className="text-2xl sm:text-3xl font-bold text-white tracking-tight">4 Bước xử lý sự cố chuẩn hóa</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-5 rounded-xl bg-slate-900/40 border border-slate-800 relative space-y-2">
              <span className="text-xs font-mono font-bold text-indigo-400 bg-indigo-950/80 px-2 py-0.5 rounded border border-indigo-500/30">Bước 1</span>
              <h4 className="font-bold text-sm text-white pt-1">Tiếp nhận yêu cầu</h4>
              <p className="text-xs text-slate-400">Khách gửi ticket qua cổng Portal hoặc trò chuyện cùng bong bóng AI.</p>
            </div>

            <div className="p-5 rounded-xl bg-slate-900/40 border border-slate-800 relative space-y-2">
              <span className="text-xs font-mono font-bold text-purple-400 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-500/30">Bước 2</span>
              <h4 className="font-bold text-sm text-white pt-1">AI Triage & Phân công</h4>
              <p className="text-xs text-slate-400">AI lọc dữ liệu cá nhân, phân loại lỗi và gán cho Kỹ thuật viên phụ trách.</p>
            </div>

            <div className="p-5 rounded-xl bg-slate-900/40 border border-slate-800 relative space-y-2">
              <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">Bước 3</span>
              <h4 className="font-bold text-sm text-white pt-1">Xử lý & Duyệt câu trả lời</h4>
              <p className="text-xs text-slate-400">Agent dùng gợi ý câu trả lời của AI Copilot, chỉnh sửa và phản hồi khách hàng.</p>
            </div>

            <div className="p-5 rounded-xl bg-slate-900/40 border border-slate-800 relative space-y-2">
              <span className="text-xs font-mono font-bold text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-500/30">Bước 4</span>
              <h4 className="font-bold text-sm text-white pt-1">Hoàn tất & Đánh giá SLA</h4>
              <p className="text-xs text-slate-400">Đóng ticket, ghi nhận thời gian giải quyết thực tế so với mục tiêu cam kết SLA.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CALL TO ACTION BOTTOM */}
      <section className="relative z-10 py-16 bg-gradient-to-b from-indigo-950/30 to-slate-950 border-t border-slate-800/80">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Sẵn sàng trải nghiệm hệ thống Service Desk thế hệ mới?
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
            Hỗ trợ đăng nhập nhanh bằng tài khoản Google, phân quyền bảo mật cao và giao diện tối ưu trên cả máy tính lẫn điện thoại.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs sm:text-sm font-bold shadow-lg shadow-indigo-600/30 transition-all hover:scale-102"
            >
              <span>Đăng nhập hệ thống</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-6 py-3 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 rounded-xl text-xs sm:text-sm font-semibold transition-colors"
            >
              <span>Tạo tài khoản mới</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. FOOTER */}
      <footer className="relative z-10 border-t border-slate-800 py-8 bg-slate-950 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <img src="/avatar/AI_support.png" alt="Logo" className="w-5 h-5 object-contain" />
            <span className="font-semibold text-slate-400">IT Service Desk AI • Nhóm 10</span>
          </div>
          <div className="flex items-center gap-6 text-[11px]">
            <Link to="/login" className="hover:text-slate-300 transition-colors">Đăng nhập</Link>
            <Link to="/register" className="hover:text-slate-300 transition-colors">Đăng ký</Link>
            <a href="/api/v1/docs" target="_blank" rel="noreferrer" className="hover:text-slate-300 transition-colors">API Swagger</a>
            <span className="text-slate-600">|</span>
            <span>Bản quyền © 2026 CSKH-IT. All rights reserved.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
