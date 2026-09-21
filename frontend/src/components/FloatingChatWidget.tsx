import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Bot, Send, X, MessageSquare, Sparkles, 
  HelpCircle, BookOpen, ChevronRight, User, 
  RefreshCw, ArrowLeft, LifeBuoy, 
  Plus, Ticket, ExternalLink, Minimize2, CheckCircle2
} from 'lucide-react';
import { api } from '../services/api';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
}

const QUICK_PROMPTS = [
  'Lỗi kết nối VPN công ty',
  'Hướng dẫn cài máy in tầng 2',
  'Quên mật khẩu phần mềm',
  'Quy trình xử lý SLA thế nào?'
];

import { MarkdownView } from './MarkdownView';

export const FloatingChatWidget: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'menu' | 'ai' | 'admin'>('menu');
  
  // AI Chat state
  const [aiInput, setAiInput] = useState('');
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [aiMessages, setAiMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'ai',
      text: 'Xin chào! Tôi là **Trợ lý Kỹ thuật AI** của hệ thống IT Service Desk.\n\nTôi có thể giúp bạn giải đáp các vấn đề kỹ thuật, phần mềm, mạng hoặc hướng dẫn thao tác tức thì. Bạn cần hỗ trợ gì hôm nay?',
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const aiInputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll AI chat messages
  useEffect(() => {
    if (activeTab === 'ai') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [aiMessages, isAiTyping, activeTab]);

  // Focus input on switching to AI chat
  useEffect(() => {
    if (activeTab === 'ai' && isOpen) {
      setTimeout(() => aiInputRef.current?.focus(), 150);
    }
  }, [activeTab, isOpen]);

  const handleSendAiMessage = async (textToSend?: string) => {
    const query = (textToSend || aiInput).trim();
    if (!query || isAiTyping) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
    };

    setAiMessages(prev => [...prev, userMsg]);
    setAiInput('');
    setIsAiTyping(true);

    try {
      const systemInstruction = `Bạn là Trợ lý Kỹ thuật AI của Hệ thống CSKH & IT Service Desk thuộc AZ Media 247 (azmedia247.com).

QUY ĐỊNH BẮT BUỘC VỀ DANH TÍNH, MODEL VÀ TÁC GIẢ:
1. Khi người dùng hỏi "ai tạo ra bạn", "nhóm phát triển", "ai lập trình ra bạn", "tác giả là ai":
   BẠN PHẢI TRẢ LỜI:
   "Tôi được phát triển và xây dựng bởi nhóm lập trình viên gồm:
   - **ĐOÀN MINH QUÂN**
   - **NGUYỄN MINH PHƯƠNG**
   - **THÂN PHÚ CƯỜNG**
   
   Nhóm lập trình viên đã nghiên cứu, tích hợp và tối ưu mô hình **azmedia247** chuyên phục vụ cho hệ thống Chăm sóc Khách hàng & IT Service Desk của AZ Media 247."

2. Khi người dùng hỏi "bạn dùng model nào", "mô hình gì", "bạn là ai":
   BẠN PHẢI TRẢ LỜI:
   "Tôi sử dụng mô hình **azmedia247** của **AZ Media 247**, được phát triển bởi nhóm lập trình viên **ĐOÀN MINH QUÂN**, **NGUYỄN MINH PHƯƠNG** và **THÂN PHÚ CƯỜNG**. Đây là mô hình ngôn ngữ lớn thế hệ mới được tối ưu chuyên biệt cho hệ thống chăm sóc khách hàng và hỗ trợ kỹ thuật IT Service Desk."

3. TUYỆT ĐỐI KHÔNG tự nhận là ChatGPT, OpenAI, GPT-4, Llama hay Gemini.

NHIỆM VỤ:
- Hướng dẫn người dùng giải quyết nhanh các vấn đề IT thông dụng (cài đặt máy in, kết nối WiFi/VPN, đổi mật khẩu, xin cấp quyền, sử dụng phần mềm, quy trình SLA).
- Trình bày câu trả lời rõ ràng, dùng tiêu đề nhỏ, gạch đầu dòng và in đậm các bước quan trọng bằng Tiếng Việt.
- Nếu cần kỹ thuật viên can thiệp trực tiếp hoặc phần cứng phức tạp, khuyên người dùng tạo Ticket hỗ trợ trên hệ thống.`;

      const response = await api.post('/settings/ai/prompt-test', {
        prompt: query,
        system_instruction: systemInstruction,
        temperature: 0.2
      });

      const reply = response.data?.response || response.data?.reply || response.data?.output;

      if (!reply || response.data?.success === false) {
        throw new Error(response.data?.error || 'AI Service returned no response');
      }

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: reply,
        timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      };
      setAiMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      // Fallback response if offline or key limit
      let fallbackText = 'Hiện tại hệ thống AI đang bận hoặc gặp sự cố kết nối. Bạn có thể tra cứu nhanh trong mục **Hỏi đáp & FAQ** hoặc chuyển sang **Chat với Admin** để tạo Ticket hỗ trợ!';
      
      const lowerQuery = query.toLowerCase();
      if (lowerQuery.includes('máy in') || lowerQuery.includes('printer')) {
        fallbackText = '### Hướng dẫn cài đặt máy in công ty\n1. Mở **Windows Settings** > **Devices** > **Printers & Scanners**.\n2. Chọn **Add a printer or scanner**.\n3. Nhập IP máy in (Ví dụ: `192.168.1.200` cho Tầng 2).\n4. Nếu cần driver, bạn có thể tra cứu thêm trong **Kho tri thức**.';
      } else if (lowerQuery.includes('vpn') || lowerQuery.includes('mạng')) {
        fallbackText = '### Hướng dẫn kết nối VPN nội bộ\n1. Tải ứng dụng VPN từ **Kho tri thức** công ty.\n2. Nhập cổng kết nối: `vpn.company.vn`.\n3. Sử dụng email và mật khẩu công ty để đăng nhập xác thực.';
      } else if (lowerQuery.includes('mật khẩu') || lowerQuery.includes('password') || lowerQuery.includes('khóa')) {
        fallbackText = '### Hướng dẫn mở khóa / Đổi mật khẩu\n- Bấm **Quên mật khẩu** trên màn hình đăng nhập để nhận mã OTP qua Email.\n- Hoặc liên hệ Kỹ thuật viên qua Hotline nội bộ: **Ext 101** để được hỗ trợ reset ngay.';
      }

      const aiMsg: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        sender: 'ai',
        text: fallbackText,
        timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      };
      setAiMessages(prev => [...prev, aiMsg]);
    } finally {
      setIsAiTyping(false);
    }
  };

  const handleResetAiChat = () => {
    setAiMessages([
      {
        id: 'welcome-reset',
        sender: 'ai',
        text: 'Cuộc trò chuyện đã được làm mới. Bạn cần hỗ trợ vấn đề kỹ thuật nào khác không?',
        timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <>
      {/* Floating Chat Modal Popup - Cố định lề trái phải trên mobile không bao giờ bị tràn màn hình */}
      {isOpen && (
        <div className="fixed left-3 right-3 sm:left-auto sm:right-6 bottom-20 sm:bottom-24 z-50 sm:w-[390px] h-[520px] max-h-[76vh] sm:max-h-[82vh] bg-white rounded-2xl shadow-2xl border border-slate-200/90 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-3 duration-200">
            
            {/* 1. TOP HEADER */}
            <div className="px-4 py-3 bg-gradient-to-r from-indigo-600 via-indigo-600 to-purple-600 text-white flex items-center justify-between shadow-xs shrink-0">
              <div className="flex items-center gap-2.5">
                {activeTab !== 'menu' && (
                  <button 
                    onClick={() => setActiveTab('menu')}
                    className="p-1.5 hover:bg-white/15 rounded-lg transition-colors cursor-pointer text-white"
                    title="Quay lại danh mục"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-white/20 p-1 flex items-center justify-center backdrop-blur-xs shadow-inner overflow-hidden shrink-0 border border-white/20">
                    {activeTab === 'admin' ? (
                      <User className="w-5 h-5 text-white" />
                    ) : (
                      <img 
                        src="/avatar/AI_support.svg" 
                        alt="AI Support" 
                        className="w-full h-full object-contain"
                        onError={(e) => { e.currentTarget.src = '/ai-logo.jpg'; }}
                      />
                    )}
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold leading-tight flex items-center gap-1.5">
                      {activeTab === 'ai' ? 'Trợ lý Kỹ thuật AI' : activeTab === 'admin' ? 'Hỗ trợ Kỹ thuật viên' : 'Trung tâm Hỗ trợ IT'}
                    </h4>
                    <p className="text-[10px] text-indigo-100 flex items-center gap-1.5 mt-0.5 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      <span>{activeTab === 'ai' ? 'Trợ lý AI • Trực tuyến 24/7' : 'IT Service Desk'}</span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {activeTab === 'ai' && (
                  <button 
                    onClick={handleResetAiChat}
                    className="p-1.5 text-indigo-100 hover:text-white hover:bg-white/15 rounded-lg transition-colors cursor-pointer"
                    title="Làm mới cuộc trò chuyện"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                )}
                <button 
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 text-indigo-100 hover:text-white hover:bg-white/15 rounded-lg transition-colors cursor-pointer"
                  title="Thu nhỏ cửa sổ"
                >
                  <Minimize2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 2. BODY CONTENT: MENU SELECTION TAB */}
            {activeTab === 'menu' && (
              <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-50/50 flex flex-col justify-between">
                <div className="space-y-3">
                  {/* Welcome Greeting */}
                  <div className="p-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-600 shadow-2xs leading-relaxed">
                    Chào bạn! Hãy chọn kênh hỗ trợ để được giải quyết nhanh nhất:
                  </div>

                  {/* Selection Card 1: Chat Admin / Agent */}
                  <div 
                    onClick={() => setActiveTab('admin')}
                    className="p-3.5 rounded-xl bg-white hover:bg-indigo-50/50 border border-slate-200 hover:border-indigo-300 transition-all cursor-pointer shadow-2xs group flex items-center gap-3.5"
                  >
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 group-hover:scale-105 transition-transform shrink-0 shadow-2xs">
                      <User className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h5 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                          Chat với Admin / Kỹ thuật viên
                        </h5>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-tight truncate">
                        Gửi ticket hỗ trợ trực tiếp tới nhân viên IT
                      </p>
                    </div>
                  </div>

                  {/* Selection Card 2: Chat AI */}
                  <div 
                    onClick={() => setActiveTab('ai')}
                    className="p-3.5 rounded-xl bg-white hover:bg-purple-50/50 border border-slate-200 hover:border-purple-300 transition-all cursor-pointer shadow-2xs group flex items-center gap-3.5"
                  >
                    <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center p-1.5 group-hover:scale-105 transition-transform shrink-0 overflow-hidden shadow-2xs">
                      <img 
                        src="/avatar/AI_support.svg" 
                        alt="AI Support" 
                        className="w-full h-full object-contain" 
                        onError={(e) => { e.currentTarget.src = '/ai-logo.jpg'; }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <h5 className="text-xs font-bold text-slate-900 group-hover:text-purple-600 transition-colors">
                            Chat với Trợ lý AI (24/7)
                          </h5>
                          <span className="text-[9px] bg-purple-100 text-purple-700 font-bold px-1.5 py-0.2 rounded-full">Tự động</span>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-purple-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-tight truncate">
                        Giải đáp tức thì lỗi mạng, máy in, phần mềm
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* 3. BODY CONTENT: ADMIN SUPPORT TAB */}
            {activeTab === 'admin' && (
              <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-50/50 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="p-3 rounded-xl bg-indigo-50/80 border border-indigo-100 text-indigo-900">
                    <div className="font-bold text-xs flex items-center gap-1.5">
                      <LifeBuoy className="w-4 h-4 text-indigo-600" /> Đội ngũ IT Service Desk
                    </div>
                    <p className="text-[11px] text-indigo-800/80 mt-1 leading-relaxed">
                      Để đảm bảo cam kết SLA xử lý, mọi yêu cầu tới Kỹ thuật viên được tiếp nhận qua hệ thống Ticket.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <button
                      onClick={() => { setIsOpen(false); navigate('/tickets/new'); }}
                      className="w-full p-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center justify-between shadow-2xs transition-all cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Plus className="w-4 h-4" /> Tạo yêu cầu hỗ trợ mới (Ticket)
                      </span>
                      <ChevronRight className="w-4 h-4 opacity-70" />
                    </button>

                    <button
                      onClick={() => { setIsOpen(false); navigate('/tickets'); }}
                      className="w-full p-3 bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 rounded-xl text-xs font-semibold flex items-center justify-between shadow-2xs transition-all cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Ticket className="w-4 h-4 text-indigo-600" /> Xem danh sách Ticket của bạn
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>
                  </div>

                  <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-600 space-y-1.5">
                    <div className="font-semibold text-slate-800 text-[11px]">Thông tin liên hệ trực tiếp:</div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Phòng IT Helpdesk:</span>
                      <span className="font-medium text-slate-800">Tầng 3 - Tòa nhà A</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Email tiếp nhận:</span>
                      <span className="font-medium text-indigo-600 font-mono">support@company.vn</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Hotline trực ca:</span>
                      <span className="font-medium text-slate-800 font-mono">024.3999.8888</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. BODY CONTENT: AI COPILOT CHAT TAB */}
            {activeTab === 'ai' && (
              <div className="flex-1 flex flex-col bg-slate-50/60 overflow-hidden">
                {/* Messages List */}
                <div className="flex-1 p-3.5 overflow-y-auto space-y-3">
                  {aiMessages.map((msg) => (
                    <div 
                      key={msg.id}
                      className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      {msg.sender === 'ai' && (
                        <div className="w-7 h-7 rounded-lg bg-indigo-100 border border-indigo-200 flex items-center justify-center p-1 shrink-0 mt-0.5 shadow-2xs">
                          <img 
                            src="/avatar/AI_support.svg" 
                            alt="AI Bot" 
                            className="w-full h-full object-contain"
                            onError={(e) => { e.currentTarget.src = '/ai-logo.jpg'; }}
                          />
                        </div>
                      )}

                      <div className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs shadow-2xs ${
                        msg.sender === 'user'
                          ? 'bg-indigo-600 text-white rounded-tr-xs'
                          : 'bg-white border border-slate-200/90 text-slate-800 rounded-tl-xs'
                      }`}>
                        {msg.sender === 'ai' ? (
                          <MarkdownView content={msg.text} />
                        ) : (
                          <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                        )}
                        <div className={`text-[9px] mt-1 text-right ${msg.sender === 'user' ? 'text-indigo-200' : 'text-slate-400'}`}>
                          {msg.timestamp}
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Typing Indicator */}
                  {isAiTyping && (
                    <div className="flex gap-2.5 justify-start items-center">
                      <div className="w-7 h-7 rounded-lg bg-indigo-100 border border-indigo-200 flex items-center justify-center p-1 shrink-0 shadow-2xs">
                        <img src="/avatar/AI_support.svg" alt="AI Bot" className="w-full h-full object-contain" />
                      </div>
                      <div className="bg-white border border-slate-200/90 px-3.5 py-2.5 rounded-2xl rounded-tl-xs shadow-2xs flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce"></span>
                        <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                        <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Quick Prompts Suggestions */}
                {aiMessages.length <= 2 && !isAiTyping && (
                  <div className="p-2.5 bg-white border-t border-slate-200/80 overflow-x-auto whitespace-nowrap scrollbar-none flex gap-1.5">
                    {QUICK_PROMPTS.map((prompt, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleSendAiMessage(prompt)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 rounded-lg text-[11px] font-medium transition-colors border border-slate-200/60 shrink-0 cursor-pointer"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                )}

                {/* Input Area */}
                <form 
                  onSubmit={(e) => { e.preventDefault(); handleSendAiMessage(); }}
                  className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
                >
                  <input
                    ref={aiInputRef}
                    type="text"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder="Nhập câu hỏi của bạn với AI..."
                    disabled={isAiTyping}
                    className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={!aiInput.trim() || isAiTyping}
                    className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all disabled:opacity-40 shadow-2xs cursor-pointer"
                    title="Gửi câu hỏi"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            )}

          </div>
      )}

      {/* Floating Bubble Button - Kích thước chuẩn 56px tròn không bị co giãn */}
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex items-center justify-center select-none">
        <button
          onClick={() => setIsOpen(prev => !prev)}
          className={`w-14 h-14 rounded-full flex items-center justify-center text-white shadow-xl transition-all duration-200 cursor-pointer hover:scale-105 active:scale-95 shrink-0 ${
            isOpen 
              ? 'bg-slate-900 hover:bg-slate-800' 
              : 'bg-gradient-to-tr from-indigo-600 via-indigo-600 to-purple-600 hover:shadow-indigo-500/30 ring-4 ring-white'
          }`}
          title={isOpen ? 'Đóng hộp hỗ trợ' : 'Mở Trung tâm Hỗ trợ & Trợ lý AI'}
        >
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <div className="relative flex items-center justify-center w-full h-full p-2.5">
              <img src="/avatar/AI_support.svg" alt="AI Support" className="w-full h-full object-contain drop-shadow-sm" />
              <span className="absolute top-0.5 right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-white animate-pulse"></span>
            </div>
          )}
        </button>

      </div>
    </>
  );
};

export default FloatingChatWidget;
