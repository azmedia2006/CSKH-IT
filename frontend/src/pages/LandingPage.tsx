import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, ArrowRight, Clock, CheckCircle2, 
  BookOpen, Users, BarChart3, Tag, HelpCircle, 
  FileText, ExternalLink, Inbox, Search, Sparkles,
  Menu, X
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const token = localStorage.getItem('token');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      
      {/* 1. TOP NAVBAR */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 sm:gap-3 min-w-0" aria-label="Trang chủ IT Service Desk">
            <img 
              src="/avatar/AI_support.svg" 
              alt="Biểu trưng IT Service Desk" 
              width="36"
              height="36"
              className="w-8 h-8 sm:w-9 sm:h-9 object-contain shrink-0" 
              loading="eager"
              decoding="async"
            />
            <div className="min-w-0">
              <span className="font-bold text-sm sm:text-base text-slate-900 leading-tight block truncate whitespace-nowrap">
                IT Service Desk
              </span>
              <span className="text-[11px] sm:text-xs text-slate-600 leading-tight hidden xs:block sm:block truncate whitespace-nowrap">
                Hệ thống Quản lý Hỗ trợ Khách hàng
              </span>
            </div>
          </Link>

          {/* Desktop Nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-700" aria-label="Thanh điều hướng chính">
            <a href="#features" className="hover:text-indigo-600 transition-colors py-2">Tính năng chính</a>
            <a href="#workflow" className="hover:text-indigo-600 transition-colors py-2">Quy trình xử lý</a>
            <a href="#roles" className="hover:text-indigo-600 transition-colors py-2">Phân quyền</a>
            <Link to="/commits" className="hover:text-indigo-600 transition-colors py-2 flex items-center gap-1.5 font-semibold text-indigo-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Lộ trình & Commits</span>
            </Link>
            <a 
              href="/api/v1/docs" 
              target="_blank" 
              rel="noreferrer" 
              className="hover:text-indigo-600 transition-colors flex items-center gap-1.5 py-2"
              aria-label="Tài liệu API Swagger mở tab mới"
            >
              <span>API Swagger</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
            </a>
          </nav>

          {/* Action buttons (Desktop) */}
          <div className="hidden sm:flex items-center gap-3">
            {token ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold shadow-xs transition-colors"
                aria-label="Chuyển đến bảng điều khiển"
              >
                <span>Vào Dashboard</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2.5 min-h-[44px] flex items-center text-slate-700 hover:text-indigo-600 hover:bg-slate-100 rounded-lg text-sm font-semibold transition-colors"
                  aria-label="Đăng nhập tài khoản"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold shadow-xs transition-colors"
                  aria-label="Đăng ký tài khoản mới"
                >
                  <span>Đăng ký ngay</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu toggle button */}
          <div className="flex sm:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
              aria-label={isMobileMenuOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng"}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-3">
            <nav className="flex flex-col space-y-2 text-sm font-medium text-slate-700" aria-label="Menu trên điện thoại">
              <a 
                href="#features" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-md hover:bg-slate-100 text-slate-800"
              >
                Tính năng chính
              </a>
              <a 
                href="#workflow" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-md hover:bg-slate-100 text-slate-800"
              >
                Quy trình xử lý
              </a>
              <a 
                href="#roles" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-md hover:bg-slate-100 text-slate-800"
              >
                Phân quyền
              </a>
              <a 
                href="/api/v1/docs" 
                target="_blank" 
                rel="noreferrer"
                className="px-3 py-2.5 rounded-md hover:bg-slate-100 text-slate-800 flex items-center justify-between"
              >
                <span>API Swagger</span>
                <ExternalLink className="w-4 h-4 text-slate-500" />
              </a>
            </nav>

            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
              {token ? (
                <Link
                  to="/dashboard"
                  className="w-full text-center px-4 py-3 min-h-[44px] bg-indigo-600 text-white rounded-lg font-semibold text-sm"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Vào Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="w-full text-center px-4 py-3 min-h-[44px] border border-slate-200 rounded-lg text-slate-800 font-semibold text-sm hover:bg-slate-50"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    to="/register"
                    className="w-full text-center px-4 py-3 min-h-[44px] bg-indigo-600 text-white rounded-lg font-semibold text-sm hover:bg-indigo-700"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Đăng ký ngay
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* 2. HERO SECTION */}
      <section className="pt-10 pb-14 sm:pt-16 sm:pb-20 border-b border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs sm:text-sm font-semibold">
            <ShieldCheck className="w-4 h-4 text-indigo-600" aria-hidden="true" />
            <span>Hệ Thống IT Service Desk Chuẩn Hóa</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 leading-snug sm:leading-tight">
            Quản Lý Yêu Cầu Hỗ Trợ & Dịch Vụ Khách Hàng
          </h1>

          <p className="text-sm sm:text-base text-slate-700 max-w-2xl mx-auto leading-relaxed">
            Hệ thống tiếp nhận ticket đa kênh, tự động phân loại mức độ ưu tiên, đếm ngược cam kết thời gian xử lý (SLA), hỗ trợ phân công nhân viên và gợi ý phản hồi nhanh chóng.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm sm:text-base font-semibold shadow-xs transition-colors"
              aria-label="Đăng nhập vào hệ thống ngay"
            >
              <span>Đăng nhập hệ thống</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 rounded-lg text-sm sm:text-base font-semibold shadow-xs transition-colors"
              aria-label="Tạo tài khoản mới để gửi ticket"
            >
              <span>Tạo tài khoản gửi ticket</span>
            </Link>
          </div>

          {/* Mockup Dashboard Preview */}
          <div className="pt-8">
            <div className="p-2 sm:p-4 rounded-2xl bg-slate-100 border border-slate-200 shadow-md">
              <div className="rounded-xl bg-white border border-slate-200 overflow-hidden text-left">
                
                {/* Header bar mockup */}
                <div className="px-3.5 py-2.5 sm:px-4 sm:py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2" style={{ whiteSpace: 'nowrap' }}>
                  <div className="flex items-center gap-2 min-w-0 overflow-hidden" style={{ whiteSpace: 'nowrap' }}>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-rose-400 inline-block shrink-0"></span>
                      <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-amber-400 inline-block shrink-0"></span>
                      <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-400 inline-block shrink-0"></span>
                    </div>
                    <span className="text-xs sm:text-sm font-semibold text-slate-800 ml-1" style={{ whiteSpace: 'nowrap' }}>
                      Bảng điều khiển Service Desk
                    </span>
                  </div>
                  <div className="hidden md:flex items-center shrink-0">
                    <span className="text-xs font-medium text-slate-500 bg-white border border-slate-200 px-2.5 py-0.5 rounded-full" style={{ whiteSpace: 'nowrap' }}>
                      Mẫu trực quan
                    </span>
                  </div>
                </div>

                {/* Mockup Table */}
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-xs sm:text-sm text-left border-collapse table-auto whitespace-nowrap" aria-label="Bảng mô phỏng danh sách ticket">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 font-semibold">
                      <tr>
                        <th scope="col" className="px-3.5 py-2.5 align-middle whitespace-nowrap">Mã Ticket</th>
                        <th scope="col" className="px-3.5 py-2.5 align-middle whitespace-nowrap">Tiêu đề yêu cầu</th>
                        <th scope="col" className="px-3.5 py-2.5 align-middle whitespace-nowrap">Danh mục</th>
                        <th scope="col" className="px-3.5 py-2.5 align-middle whitespace-nowrap">Mức ưu tiên</th>
                        <th scope="col" className="px-3.5 py-2.5 align-middle whitespace-nowrap">Người xử lý</th>
                        <th scope="col" className="px-3.5 py-2.5 align-middle whitespace-nowrap">Trạng thái</th>
                        <th scope="col" className="px-3.5 py-2.5 align-middle whitespace-nowrap text-right">Hạn SLA</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-800">
                      <tr className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap font-mono font-bold text-indigo-600">TCK-1001</td>
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap font-medium text-slate-900">Mất kết nối mạng VPN toàn văn phòng</td>
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap"><span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs inline-block">Mạng & VPN</span></td>
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap"><span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 inline-block">P1 Khẩn cấp</span></td>
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap text-slate-700">Phạm Quốc Tuấn</td>
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap"><span className="px-2 py-0.5 rounded text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 inline-block">Đang xử lý</span></td>
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap text-right text-rose-700 font-mono font-semibold">Còn 45 phút</td>
                      </tr>
                      <tr className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap font-mono font-bold text-indigo-600">TCK-1002</td>
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap font-medium text-slate-900">Yêu cầu cài đặt máy in tại tầng 3</td>
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap"><span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs inline-block">Thiết bị</span></td>
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap"><span className="px-2 py-0.5 rounded text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 inline-block">P3 Trung bình</span></td>
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap text-slate-700">Nguyễn Văn Kỹ Thuật</td>
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap"><span className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 inline-block">Đã giải quyết</span></td>
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap text-right text-emerald-700 font-mono font-semibold">Đạt chuẩn SLA</td>
                      </tr>
                      <tr className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap font-mono font-bold text-indigo-600">TCK-1003</td>
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap font-medium text-slate-900">Quên mật khẩu phần mềm kế toán</td>
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap"><span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs inline-block">Tài khoản</span></td>
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap"><span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200 inline-block">P2 Cao</span></td>
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap text-slate-500 italic">Chưa phân công</td>
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap"><span className="px-2 py-0.5 rounded text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 inline-block">Mới tạo</span></td>
                        <td className="px-3.5 py-2.5 align-middle whitespace-nowrap text-right text-slate-700 font-mono font-semibold">Còn 2h 15m</td>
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
      <section id="features" className="py-14 sm:py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <h2 className="text-xs sm:text-sm font-bold text-indigo-600 uppercase tracking-wider">Tính năng hệ thống</h2>
            <p className="text-2xl sm:text-3xl font-bold text-slate-900">
              Đáp ứng đầy đủ các yêu cầu nghiệp vụ quản lý hỗ trợ
            </p>
            <p className="text-sm text-slate-600">
              Thiết kế theo chuẩn ITIL Service Desk, hỗ trợ phân loại và tối ưu thời gian xử lý yêu cầu.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                <Tag className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Quản lý & Phân loại Ticket</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Tạo yêu cầu, cập nhật trạng thái theo vòng đời (Mới, Đang xử lý, Chờ khách, Đã giải quyết, Đã đóng). Hỗ trợ AI gợi ý phân loại nhóm vấn đề.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                <Clock className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Cam kết SLA & Đếm ngược</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Tự động tính toán deadline phản hồi và giải quyết dựa theo mức độ nghiêm trọng (P1 đến P4), cảnh báo nguy cơ vi phạm thời gian phục vụ.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                <Sparkles className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Trợ lý AI Hỗ trợ Kỹ thuật</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Tự động tóm tắt nội dung ticket dài, tra cứu tài liệu Knowledge Base và gợi ý câu trả lời chính xác giúp nhân viên giải quyết nhanh hơn.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                <BookOpen className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Kho Tri Thức & FAQ</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Lưu trữ các bài viết hướng dẫn khắc phục sự cố thường gặp, hỗ trợ người dùng tự tra cứu giải quyết mà không cần chờ nhân viên.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                <Users className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Phân công & Điều phối Công việc</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Trưởng nhóm (Team Lead) dễ dàng chỉ định nhân viên phụ trách ticket, theo dõi tải công việc và chuyển giao quyền xử lý linh hoạt.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                <BarChart3 className="w-5 h-5" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Báo cáo & Thống kê KPI</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Biểu đồ tỷ lệ hoàn thành SLA, số lượng ticket theo danh mục, thời gian giải quyết trung bình (MTTR) phục vụ đánh giá chất lượng.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* WORKFLOW SECTION */}
      <section id="workflow" className="py-14 sm:py-20 bg-white border-t border-slate-200 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <h2 className="text-xs sm:text-sm font-bold text-indigo-600 uppercase tracking-wider">Quy trình xử lý chuẩn</h2>
            <p className="text-2xl sm:text-3xl font-bold text-slate-900">
              Vòng đời giải quyết yêu cầu dịch vụ (ITIL)
            </p>
            <p className="text-sm text-slate-600">
              Quy trình chuẩn hóa 4 bước từ khi tiếp nhận đến khi đánh giá chất lượng dịch vụ.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Step 1 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 hover:border-indigo-300 hover:shadow-sm transition-all group">
              <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                01
              </div>
              <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">Tiếp nhận & Tạo Ticket</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Người dùng gửi yêu cầu qua Portal hoặc Email. Hệ thống tạo mã định danh duy nhất và gửi email xác nhận ngay lập tức.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 hover:border-indigo-300 hover:shadow-sm transition-all group">
              <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                02
              </div>
              <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">AI Phân loại & Cam kết SLA</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Trí tuệ nhân tạo nhận diện mức ưu tiên (P1-P4) và nhóm sự cố. Hệ thống tự động kích hoạt đồng hồ đếm ngược SLA giải quyết.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 hover:border-indigo-300 hover:shadow-sm transition-all group">
              <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                03
              </div>
              <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">Phân công & Xử lý sự cố</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Điều phối viên giao ticket cho kỹ thuật viên phù hợp. Kỹ thuật viên sử dụng AI Copilot và Kho tri thức để xử lý nhanh chóng.
              </p>
            </div>

            {/* Step 4 */}
            <div className="p-6 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 hover:border-indigo-300 hover:shadow-sm transition-all group">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                04
              </div>
              <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">Đóng Ticket & Đánh giá</h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Thông báo kết quả giải quyết cho khách hàng, ghi nhận chỉ số SLA đạt chuẩn và lưu lại giải pháp vào thư viện Knowledge Base.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 4. ROLES SECTION */}
      <section id="roles" className="py-14 sm:py-20 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          <div className="text-center space-y-2 max-w-xl mx-auto">
            <h2 className="text-xs sm:text-sm font-bold text-indigo-600 uppercase tracking-wider">Phân quyền người dùng</h2>
            <p className="text-2xl sm:text-3xl font-bold text-slate-900">4 Vai trò chuyên biệt trong hệ thống</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-md inline-block">ADMIN</span>
              <h3 className="text-sm font-bold text-slate-900 pt-1">Quản trị viên hệ thống</h3>
              <p className="text-xs sm:text-sm text-slate-600">Toàn quyền cấu hình SLA, quản lý tài khoản, cấu hình AI và xóa ticket.</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-md inline-block">TEAM_LEAD</span>
              <h3 className="text-sm font-bold text-slate-900 pt-1">Trưởng nhóm hỗ trợ</h3>
              <p className="text-xs sm:text-sm text-slate-600">Giám sát công việc, phân công ticket cho nhân viên, xem báo cáo thống kê KPI.</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-md inline-block">SUPPORT_AGENT</span>
              <h3 className="text-sm font-bold text-slate-900 pt-1">Kỹ thuật viên (Agent)</h3>
              <p className="text-xs sm:text-sm text-slate-600">Tiếp nhận xử lý ticket được giao, dùng AI Copilot trả lời và đóng yêu cầu.</p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <span className="text-xs font-bold text-slate-800 bg-white border border-slate-300 px-2.5 py-1 rounded-md inline-block">REQUESTER</span>
              <h3 className="text-sm font-bold text-slate-900 pt-1">Khách hàng / Nhân viên</h3>
              <p className="text-xs sm:text-sm text-slate-600">Cổng Portal gửi ticket mới, theo dõi tiến độ xử lý và trao đổi với kỹ thuật.</p>
            </div>

          </div>
        </div>
      </section>

      {/* 5. BOTTOM CTA */}
      <section className="py-14 sm:py-20 bg-slate-50">
        <div className="max-w-3xl mx-auto px-4 text-center space-y-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Bắt đầu trải nghiệm hệ thống IT Service Desk
          </h2>
          <p className="text-sm sm:text-base text-slate-600 max-w-lg mx-auto">
            Đăng nhập ngay để theo dõi và xử lý các yêu cầu hỗ trợ, hoặc tạo tài khoản mới để gửi ticket.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 min-h-[48px] bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm sm:text-base font-semibold shadow-xs transition-colors"
              aria-label="Đăng nhập tài khoản của bạn"
            >
              <span>Đăng nhập</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/register"
              className="w-full sm:w-auto px-6 py-3 min-h-[48px] flex items-center justify-center bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 rounded-lg text-sm sm:text-base font-semibold shadow-xs transition-colors"
              aria-label="Đăng ký tài khoản gửi ticket mới"
            >
              <span>Đăng ký tài khoản</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 6. FOOTER */}
      <footer className="border-t border-slate-200 bg-white py-8 text-xs sm:text-sm text-slate-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <img 
              src="/avatar/AI_support.svg" 
              alt="Logo biểu trưng IT Service Desk" 
              width="24"
              height="24"
              className="w-6 h-6 object-contain" 
              loading="lazy"
              decoding="async"
            />
            <span className="font-semibold text-slate-800">IT Service Desk</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-5 text-xs sm:text-sm">
            <Link to="/login" className="hover:text-indigo-600 transition-colors py-1">Đăng nhập</Link>
            <Link to="/register" className="hover:text-indigo-600 transition-colors py-1">Đăng ký</Link>
            <a 
              href="/api/v1/docs" 
              target="_blank" 
              rel="noreferrer" 
              className="hover:text-indigo-600 transition-colors py-1"
              aria-label="Xem tài liệu Swagger API"
            >
              Swagger API
            </a>
            <span className="text-slate-500">© 2026 CSKH-IT. All rights reserved.</span>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default LandingPage;
