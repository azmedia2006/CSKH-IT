import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Terminal,
  ArrowLeft,
  Maximize2,
  Minimize2,
  RefreshCw,
  Sparkles,
  Send,
  Play,
  Copy,
  Check,
  CheckCircle2,
  AlertCircle,
  LogOut,
  PlusCircle,
  Trash2,
  XCircle,
  ExternalLink
} from 'lucide-react';

interface ServerStatus {
  current_command: string;
  is_ai: boolean;
  is_busy: boolean;
}

export const CmdPage: React.FC = () => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [key, setKey] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [inputCommand, setInputCommand] = useState('');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; isError?: boolean } | null>(null);
  const [activeTab, setActiveTab] = useState<'ai' | 'linux'>('ai');
  const [serverStatus, setServerStatus] = useState<ServerStatus | null>(null);

  const showToast = useCallback((text: string, isError = false) => {
    setToastMessage({ text, isError });
    setTimeout(() => setToastMessage(null), 2500);
  }, []);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch('/cmd-exec');
      if (res.ok) {
        const data = await res.json();
        setServerStatus({
          current_command: data.current_command || 'unknown',
          is_ai: Boolean(data.is_ai),
          is_busy: Boolean(data.is_busy)
        });
      }
    } catch {
      // Ignored
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 4000);
    return () => clearInterval(interval);
  }, [fetchStatus]);

  // Gọi API điều khiển
  const sendAction = async (payload: { action: string; cmd?: string; prompt?: string }, fallbackMsg?: string) => {
    setIsExecuting(true);
    try {
      const res = await fetch('/cmd-exec', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        showToast(data.message || fallbackMsg || 'Thao tác thành công');
        setTimeout(fetchStatus, 300);
      } else {
        showToast('Lỗi gửi lệnh đến máy chủ', true);
      }
    } catch {
      showToast('Lỗi kết nối mạng', true);
    } finally {
      setIsExecuting(false);
    }
  };

  // 1. Nút Vào Thẳng AI
  const handleEnterAi = () => {
    sendAction({ action: 'enter_ai' }, '✨ Đang kết nối vào Codex AI...');
  };

  // 2. Nút Thoát AI
  const handleExitAi = () => {
    sendAction({ action: 'exit_ai' }, '⏹️ Đã gửi tín hiệu thoát AI');
  };

  // 3. Nút Tạo CMD Mới (Reset terminal sạch sẽ mà không rớt WebSocket)
  const handleNewSession = async () => {
    await sendAction({ action: 'new_session' }, '⚡ Đã khởi tạo phiên CMD mới');
  };

  // 4. Nút Dừng Lệnh Đang Chạy (Ctrl+C)
  const handleInterrupt = () => {
    sendAction({ action: 'ctrl_c' }, '🛑 Đã gửi phím ngắt Ctrl+C');
  };

  // 5. Nút Xóa Màn Hình (Clear)
  const handleClear = () => {
    sendAction({ action: 'clear' }, '🧹 Đã xóa sạch màn hình terminal');
  };

  // 6. Gửi lệnh Linux bất kỳ
  const handleRunCommand = (cmd: string) => {
    const raw = cmd.trim();
    if (!raw) return;
    sendAction({ action: 'cmd', cmd: raw }, `Đã gửi: "${raw}"`);
  };

  // 7. Giao việc cho AI
  const handleSendAi = (text?: string) => {
    const prompt = (text || aiPrompt).trim();
    if (!prompt) return;

    sendAction({ action: 'ai_task', prompt }, '✨ AI đang bắt đầu xử lý...');
    setAiPrompt('');
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    showToast('Đã copy vào bộ nhớ');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleReloadTerminal = () => {
    setKey((prev) => prev + 1);
    showToast('Đang tải lại giao diện terminal...');
  };

  const aiTemplates = [
    { label: '📊 Tình trạng hệ thống', prompt: 'Báo cáo tình trạng tải phần cứng: CPU, RAM, ổ cứng và các container Docker' },
    { label: '🧹 Dọn dẹp Cache & Rác', prompt: 'Kiểm tra và dọn dẹp các tệp log và cache docker không dùng an toàn' },
    { label: '🔍 Xem log lỗi Nginx', prompt: 'Xem 100 dòng log lỗi mới nhất của Nginx qua docker logs --tail 100 cskh-nginx-1 và báo cáo các điểm bất thường' },
    { label: '🚀 Cập nhật & Build lại Web', prompt: 'Kiểm tra git status trong /root/CSKH/CSKH và build lại frontend nếu có thay đổi' }
  ];

  const linuxPresets = [
    { id: 'git_status', label: 'Git Status', cmd: 'git -C /root/CSKH/CSKH status' },
    { id: 'git_log', label: '5 Commits', cmd: 'git -C /root/CSKH/CSKH log -n 5 --oneline' },
    { id: 'docker_ps', label: 'Docker PS', cmd: 'docker ps' },
    { id: 'htop', label: 'HTOP Resource', cmd: 'htop' },
    { id: 'df', label: 'Ổ đĩa (df -h)', cmd: 'df -h' }
  ];

  const hasToken = typeof window !== 'undefined' && Boolean(localStorage.getItem('token'));

  return (
    <div
      className={`h-[100dvh] max-h-[100dvh] bg-[#070913] text-slate-100 flex flex-col font-sans antialiased overflow-hidden selection:bg-indigo-600 selection:text-white ${
        isFullscreen ? 'fixed inset-0 z-50' : ''
      }`}
    >
      {/* Toast popup */}
      {toastMessage && (
        <div className="fixed top-3 right-4 z-50 flex items-center gap-2 bg-slate-900/95 border border-indigo-500/50 text-indigo-200 text-xs px-3.5 py-2 rounded-xl shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-2">
          {toastMessage.isError ? (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Top Bar */}
      <header className="h-12 sm:h-13 bg-[#0c1021] border-b border-slate-800/80 px-2.5 sm:px-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Link
            to={hasToken ? '/dashboard' : '/'}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors px-2 py-1 rounded-lg hover:bg-slate-800"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{hasToken ? 'Về Dashboard' : 'Trang chủ'}</span>
          </Link>

          <span className="text-slate-800">/</span>

          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold">
              <Terminal className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs sm:text-sm font-semibold text-slate-200 tracking-tight">Terminal & AI</span>
          </div>

          {/* Badge trạng thái */}
          <div className="hidden md:flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-900/90 border border-slate-800 text-[11px] font-mono text-slate-400">
            <span
              className={`w-2 h-2 rounded-full ${
                serverStatus?.is_ai
                  ? 'bg-purple-400 animate-pulse'
                  : serverStatus?.is_busy
                  ? 'bg-amber-400 animate-pulse'
                  : 'bg-emerald-400'
              }`}
            />
            <span>
              {serverStatus?.is_ai
                ? 'Codex AI'
                : serverStatus?.is_busy
                ? `Chạy (${serverStatus.current_command})`
                : 'Bash sẵn sàng'}
            </span>
          </div>
        </div>

        {/* Cụm Nút Điều Khiển */}
        <div className="flex items-center gap-1 sm:gap-1.5">
          {/* Nút Vào Thẳng AI */}
          <button
            type="button"
            onClick={handleEnterAi}
            disabled={isExecuting}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-gradient-to-r from-indigo-500 via-purple-600 to-pink-500 hover:opacity-95 active:scale-95 text-white text-xs font-semibold shadow-sm cursor-pointer disabled:opacity-50"
            title="Kết nối trực tiếp vào giao diện AI Codex"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="text-xs font-medium">Vào AI</span>
          </button>

          {/* Nút Thoát AI */}
          <button
            type="button"
            onClick={handleExitAi}
            disabled={isExecuting}
            className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 hover:text-rose-200 text-xs font-medium transition-all cursor-pointer"
            title="Dừng và thoát chế độ AI về Bash"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Thoát AI</span>
          </button>

          {/* Nút Tạo CMD Mới */}
          <button
            type="button"
            onClick={handleNewSession}
            disabled={isExecuting}
            className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 hover:text-emerald-200 text-xs font-medium transition-all cursor-pointer"
            title="Tạo phiên CMD mới tinh (reset bash)"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">CMD Mới</span>
          </button>

          {/* Nút Dừng Ctrl+C */}
          <button
            type="button"
            onClick={handleInterrupt}
            disabled={isExecuting}
            className="p-1.5 rounded-lg text-amber-400 hover:text-amber-300 hover:bg-slate-800 border border-slate-800 transition-colors cursor-pointer"
            title="Dừng lệnh đang chạy (Ctrl+C)"
          >
            <XCircle className="w-4 h-4" />
          </button>

          {/* Nút Xóa Màn Hình */}
          <button
            type="button"
            onClick={handleClear}
            disabled={isExecuting}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800 transition-colors cursor-pointer"
            title="Xóa màn hình (Clear)"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          {/* Nút Tải Lại Iframe Terminal */}
          <button
            type="button"
            onClick={handleReloadTerminal}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800 transition-colors cursor-pointer"
            title="Tải lại giao diện Terminal"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Mở riêng tab ttyd full màn */}
          <a
            href="/ttyd/"
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800 transition-colors cursor-pointer inline-flex items-center justify-center"
            title="Mở Terminal trong Tab mới"
          >
            <ExternalLink className="w-4 h-4" />
          </a>

          {/* Nút Toàn Màn Hình */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800 transition-colors cursor-pointer"
            title={isFullscreen ? 'Thu nhỏ' : 'Toàn màn hình'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 flex flex-col min-h-0 p-2 sm:p-3 gap-2 max-w-7xl w-full mx-auto">
        {/* Điều khiển thông minh dạng Tab */}
        <div className="bg-[#0b1021] border border-slate-800/80 rounded-xl p-2 sm:p-2.5 shadow-md flex flex-col gap-2 shrink-0">
          {/* Hàng Tab & Tác vụ mẫu */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-1.5 sm:gap-2">
            <div className="flex items-center gap-1 p-0.5 bg-slate-900 rounded-lg border border-slate-800/70 self-start">
              <button
                type="button"
                onClick={() => setActiveTab('ai')}
                className={`px-2.5 sm:px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'ai'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ✨ Ra lệnh cho AI
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('linux')}
                className={`px-2.5 sm:px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'linux'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ⚡ Lệnh Linux
              </button>
            </div>

            {/* Quick Actions bên phải */}
            {activeTab === 'ai' ? (
              <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 overflow-x-auto pb-0.5">
                {aiTemplates.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => handleSendAi(item.prompt)}
                    className="text-[11px] px-2 py-0.5 rounded-md bg-slate-900 hover:bg-indigo-950/80 hover:text-indigo-300 text-slate-300 border border-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 overflow-x-auto pb-0.5">
                {linuxPresets.map((item) => (
                  <div
                    key={item.id}
                    className="inline-flex items-center gap-1 bg-slate-900 border border-slate-800 rounded-md px-1.5 py-0.5 shrink-0"
                  >
                    <span className="text-[11px] text-slate-300 font-mono">{item.label}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(item.cmd, item.id)}
                      className="text-[10px] text-slate-400 hover:text-white px-0.5 cursor-pointer"
                      title="Copy lệnh"
                    >
                      {copiedKey === item.id ? <Check className="w-2.5 h-2.5 text-emerald-400" /> : 'Copy'}
                    </button>
                    <span className="text-slate-700">|</span>
                    <button
                      type="button"
                      onClick={() => handleRunCommand(item.cmd)}
                      className="text-[10px] text-emerald-400 hover:text-emerald-300 font-medium px-0.5 cursor-pointer"
                      title="Nhập thẳng vào terminal"
                    >
                      Chạy
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Ô Nhập Input */}
          {activeTab === 'ai' ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendAi();
              }}
              className="flex items-center gap-1.5 sm:gap-2"
            >
              <input
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Nhập câu hỏi hoặc việc cần AI làm (VD: Xem cấu hình docker, tối ưu RAM)..."
                className="flex-1 min-w-0 bg-slate-950/90 border border-slate-800 rounded-lg px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              />
              <button
                type="submit"
                disabled={!aiPrompt.trim() || isExecuting}
                className="inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-semibold transition-all cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Giao việc</span>
              </button>
            </form>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!inputCommand.trim()) return;
                handleRunCommand(inputCommand);
                setInputCommand('');
              }}
              className="flex items-center gap-1.5 sm:gap-2"
            >
              <div className="flex-1 min-w-0 flex items-center bg-slate-950/90 border border-slate-800 rounded-lg px-2 sm:px-2.5 py-1">
                <span className="font-mono text-emerald-400 text-xs font-semibold select-none mr-1.5 shrink-0">
                  root@vps:~$
                </span>
                <input
                  type="text"
                  value={inputCommand}
                  onChange={(e) => setInputCommand(e.target.value)}
                  placeholder="Gõ lệnh Linux (git pull, docker restart, ls -la...)"
                  className="flex-1 min-w-0 bg-transparent border-none text-xs sm:text-sm font-mono text-slate-100 placeholder-slate-500 focus:outline-none"
                />
              </div>

              {inputCommand.trim() && (
                <button
                  type="button"
                  onClick={() => handleCopy(inputCommand, 'custom')}
                  className="px-2 sm:px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium cursor-pointer shrink-0"
                >
                  Copy
                </button>
              )}

              <button
                type="submit"
                disabled={!inputCommand.trim() || isExecuting}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-semibold transition-all cursor-pointer shrink-0"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>Chạy</span>
              </button>
            </form>
          )}
        </div>

        {/* Khung Terminal Tự Động Co Giãn Vừa Vặn */}
        <div className="flex-1 min-h-0 rounded-xl overflow-hidden border border-slate-800 bg-[#06080e] shadow-2xl relative flex flex-col">
          {/* Header xterm */}
          <div className="h-6 sm:h-7 bg-[#0a0f1d] border-b border-slate-800 px-3 flex items-center justify-between text-xs select-none shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80 inline-block" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80 inline-block" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block" />
              <span className="ml-2 font-mono text-[10px] sm:text-[11px] text-slate-400">root@azmedia247: codex_agent</span>
            </div>

            <div className="flex items-center gap-2 text-[10px] sm:text-[11px] text-slate-500 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
              <span>WebSocket Connected</span>
            </div>
          </div>

          {/* Iframe PTY Terminal */}
          <iframe
            key={key}
            src="/ttyd/"
            title="Terminal Console"
            className="flex-1 w-full h-full border-none outline-none bg-[#06080e]"
          />
        </div>
      </main>
    </div>
  );
};

export default CmdPage;
