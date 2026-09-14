import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, ArrowRight, Clock, CheckCircle2, 
  BookOpen, Users, BarChart3, Tag, HelpCircle, 
  FileText, ExternalLink, Inbox, Search, Sparkles
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const token = localStorage.getItem('token');

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col font-sans">
      
      {/* 1. TOP NAVBAR */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img 
              src="/avatar/AI_support.png" 
              alt="Logo" 
              className="w-9 h-9 object-contain" 
            />
            <div>
              <span className="font-bold text-base text-slate-900 leading-tight block">
                IT Service Desk
              </span>
              <span className="text-[11px] text-slate-500 block">
                Hệ thống Quản lý Hỗ trợ Khách hàng
              </span>
            </div>
          </Link>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-600">
            <a href="#features" className="hover:text-indigo-600 transition-colors">Tính năng chính</a>
            <a href="#workflow" className="hover:text-indigo-600 transition-colors">Quy trình xử lý</a>
            <a href="#roles" className="hover:text-indigo-600 transition-colors">Phân quyền</a>
            <a href="/api/v1/docs" target="_blank" rel="noreferrer" className="hover:text-indigo-600 transition-colors flex items-center gap-1">
              <span>API Swagger</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
          </nav>

          {/* Action buttons */}
          <div className="flex items-center gap-2.5">
            {token ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-2xs transition-colors"
              >
                <span>Vào Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 py-2 text-slate-700 hover:text-indigo-600 hover:bg-slate-100 rounded-lg text-xs font-semibold transition-colors"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-2xs transition-colors"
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
      <section className="pt-12 pb-16 sm:pt-16 sm:pb-20 border-b border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
            <span>Hệ Thống IT Service Desk Chuẩn Hóa • Nhóm 10</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-tight sm:leading-tight">
            Quản Lý Yêu Cầu Hỗ Trợ & Dịch Vụ Khách Hàng
          </h1>

          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Hệ thống tiếp nhận ticket đa kênh, tự động phân loại mức độ ưu tiên, đếm ngược cam kết thời gian xử lý (SLA), hỗ trợ phân công nhân viên và gợi ý phản hồi nhanh chóng.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs sm:text-sm font-semibold shadow-2xs transition-colors"
            >
              <span>Đăng nhập hệ thống</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs sm:text-sm font-semibold shadow-2xs transition-colors"
            >
              <span>Tạo tài khoản mới</span>
            </Link>
          </div>

          {/* Realistic Product Mockup: Tickets View */}
          <div className="pt-6">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-2 sm:p-3 shadow-xs text-left">
              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden shadow-2xs">
                
                {/* Mockup Toolbar */}
                <div className="px-4 py-2.5 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 text-slate-700 font-semibold">
                    <Inbox className="w-4 h-4 text-indigo-600" />
                    <span>Danh sách Ticket gần đây</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-500">Mẫu trực quan</span>
                  </div>
                </div>

                {/* Mockup Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50/50 border-b border-slate-200 text-slate-600 font-semibold">
                      <tr>
                        <th className="px-3.5 py-2">Mã Ticket</th>
                        <th className="px-3.5 py-2">Tiêu đề yêu cầu</th>
                        <th className="px-3.5 py-2">Danh mục</th>
                        <th className="px-3.5 py-2">Mức ưu tiên</th>
                        <th className="px-3.5 py-2">Người xử lý</th>
                        <th className="px-3.5 py-2">Trạng thái</th>
                        <th className="px-3.5 py-2 text-right">Hạn SLA</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      <tr className="hover:bg-slate-50/50">
                        <td className="px-3.5 py-2 font-mono font-bold text-indigo-600">TCK-1001</td>
                        <td className="px-3.5 py-2 font-medium text-slate-900">Mất kết nối mạng VPN toàn văn phòng</td>
                        <td className="px-3.5 py-2"><span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px]">Mạng & VPN</span></td>
                        <td className="px-3.5 py-2"><span className="px-2 py-0.5 rounded text-[11px] font-bold bg-rose-50 text-rose-700 border border-rose-200">P1 Khẩn cấp</span></td>
                        <td className="px-3.5 py-2 text-slate-600">Phạm Quốc Tuấn</td>
                        <td className="px-3.5 py-2"><span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">Đang xử lý</span></td>
                        <td className="px-3.5 py-2 text-right text-rose-600 font-mono font-semibold">Còn 45 phút</td>
                      </tr>
                      <tr className="hover:bg-slate-50/50">
                        <td className="px-3.5 py-2 font-mono font-bold text-indigo-600">TCK-1002</td>
                        <td className="px-3.5 py-2 font-medium text-slate-900">Yêu cầu cài đặt máy in tại tầng 3</td>
                        <td className="px-3.5 py-2"><span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px]">Thiết bị</span></td>
                        <td className="px-3.5 py-2"><span className="px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">P3 Trung bình</span></td>
                        <td className="px-3.5 py-2 text-slate-600">Nguyễn Văn Kỹ Thuật</td>
                        <td className="px-3.5 py-2"><span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Đã giải quyết</span></td>
                        <td className="px-3.5 py-2 text-right text-emerald-600 font-mono font-semibold">Đạt chuẩn SLA</td>
                      </tr>
                      <tr className="hover:bg-slate-50/50">
                        <td className="px-3.5 py-2 font-mono font-bold text-indigo-600">TCK-1003</td>
                        <td className="px-3.5 py-2 font-medium text-slate-900">Quên mật khẩu phần mềm kế toán</td>
                        <td className="px-3.5 py-2"><span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[11px]">Tài khoản</span></td>
                        <td className="px-3.5 py-2"><span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">P2 Cao</span></td>
                        <td className="px-3.5 py-2 text-slate-400 italic">Chưa phân công</td>
                        <td className="px-3.5 py-2"><span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">Mới tạo</span></td>
                        <td className="px-3.5 py-2 text-right text-slate-600 font-mono font-semibold">Còn 2h 15m</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 3. CORE FEATURES */}
      <section id="features" className="py-16 bg-[#f8fafc]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Tính năng hệ thống</h2>
            <p className="text-xl sm:text-2xl font-bold text-slate-900">
              Đáp ứng đầy đủ các yêu cầu nghiệp vụ quản lý hỗ trợ
            </p>
            <p className="text-xs sm:text-sm text-slate-500">
              Thiết kế theo chuẩn ITIL Service Desk, hỗ trợ phân loại và tối ưu thời gian xử lý yêu cầu.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            
            <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                <Tag className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Quản lý & Phân loại Ticket</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tạo yêu cầu, cập nhật trạng thái theo vòng đời (Mới, Đang xử lý, Chờ khách, Đã giải quyết, Đã đóng). Hỗ trợ AI gợi ý phân loại nhóm vấn đề.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                <Clock className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Theo dõi Cam kết SLA</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Thiết lập hạn phản hồi và xử lý theo từng mức ưu tiên P1 (Khẩn cấp) đến P4 (Thấp). Đếm ngược thời gian và cảnh báo khi sắp quá hạn.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
                <Users className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Phân công Nhân viên</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Trưởng nhóm và Quản trị viên phân chia ticket cho Kỹ thuật viên (Support Agent) phụ trách. Theo dõi tiến độ và lịch sử xử lý.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-amber-50 border border-amber-100 flex items-center justify-center text-amber-600">
                <Sparkles className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Trợ lý AI Hỗ trợ Xử lý</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tự động phác thảo câu trả lời nháp để nhân viên duyệt trước khi gửi khách hàng, tóm tắt lịch sử trao đổi dài thành các ý chính ngắn gọn.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-cyan-50 border border-cyan-100 flex items-center justify-center text-cyan-600">
                <BookOpen className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Kho Tri thức & Hỏi đáp (FAQ)</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Lưu trữ các bài viết hướng dẫn khắc phục sự cố, tài liệu phần mềm và câu hỏi thường gặp giúp khách hàng tự giải quyết vấn đề nhanh chóng.
              </p>
            </div>

            <div className="p-5 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600">
                <BarChart3 className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Báo cáo & Thống kê KPI</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Biểu đồ thống kê số lượng yêu cầu theo ngày/tuần, tỷ lệ đạt cam kết SLA, nhóm vấn đề thường gặp và thời gian giải quyết trung bình.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 4. ROLES / USERS SECTION */}
      <section id="roles" className="py-14 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          
          <div className="text-center space-y-2 max-w-xl mx-auto">
            <h2 className="text-xs font-bold text-indigo-600 uppercase tracking-wider">Phân quyền người dùng</h2>
            <p className="text-xl sm:text-2xl font-bold text-slate-900">4 Vai trò chuyên biệt trong hệ thống</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <span className="text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded">ADMIN</span>
              <h4 className="text-xs font-bold text-slate-900 pt-1">Quản trị viên hệ thống</h4>
              <p className="text-xs text-slate-500">Toàn quyền cấu hình SLA, quản lý tài khoản, cấu hình AI và xóa ticket.</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded">TEAM_LEAD</span>
              <h4 className="text-xs font-bold text-slate-900 pt-1">Trưởng nhóm hỗ trợ</h4>
              <p className="text-xs text-slate-500">Giám sát công việc, phân công ticket cho nhân viên, xem báo cáo thống kê KPI.</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <span className="text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">SUPPORT_AGENT</span>
              <h4 className="text-xs font-bold text-slate-900 pt-1">Kỹ thuật viên (Agent)</h4>
              <p className="text-xs text-slate-500">Tiếp nhận xử lý ticket được giao, dùng AI Copilot trả lời và đóng yêu cầu.</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <span className="text-[10px] font-bold text-slate-700 bg-white border border-slate-200 px-2 py-0.5 rounded">REQUESTER</span>
              <h4 className="text-xs font-bold text-slate-900 pt-1">Khách hàng / Nhân viên</h4>
              <p className="text-xs text-slate-500">Cổng Portal gửi ticket mới, theo dõi tiến độ xử lý và trao đổi với kỹ thuật.</p>
            </div>

          </div>
        </div>
      </section>

      {/* 5. BOTTOM CTA */}
      <section className="py-14 bg-[#f8fafc]">
        <div className="max-w-3xl mx-auto px-4 text-center space-y-4">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            Bắt đầu trải nghiệm hệ thống IT Service Desk
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto">
            Đăng nhập ngay để theo dõi và xử lý các yêu cầu hỗ trợ, hoặc tạo tài khoản mới để gửi ticket.
          </p>
          <div className="pt-2 flex items-center justify-center gap-3">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-2xs transition-colors"
            >
              <span>Đăng nhập</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold shadow-2xs transition-colors"
            >
              <span>Đăng ký tài khoản</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. FOOTER */}
      <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <img src="/avatar/AI_support.png" alt="Logo" className="w-4 h-4 object-contain" />
            <span className="font-semibold text-slate-700">IT Service Desk • Nhóm 10</span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <Link to="/login" className="hover:text-indigo-600 transition-colors">Đăng nhập</Link>
            <Link to="/register" className="hover:text-indigo-600 transition-colors">Đăng ký</Link>
            <a href="/api/v1/docs" target="_blank" rel="noreferrer" className="hover:text-indigo-600 transition-colors">Swagger API</a>
            <span className="text-slate-400">© 2026 CSKH-IT. All rights reserved.</span>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default LandingPage;
