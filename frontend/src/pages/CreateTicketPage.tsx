import { formatErrorMessage } from '../utils/formatError';
import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { ticketApi } from '../services/ticketApi';
import { Send, ArrowLeft, Loader2, AlertCircle } from 'lucide-react';

export const CreateTicketPage = () => {
  const user = (() => {
    try {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  })();

  if (user && user.role_name !== 'REQUESTER') {
    return <Navigate to="/tickets" replace />;
  }
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const newTicket = await ticketApi.createTicket({ title, description });
      if (newTicket && newTicket.id) {
        navigate(`/tickets/${newTicket.id}`);
      } else {
        navigate('/tickets');
      }
    } catch (error: any) {
      console.error('Failed to create ticket', error);
      const detail = error.response?.data?.detail;
      const msg = formatErrorMessage(error, 'Tạo ticket thất bại. Vui lòng kiểm tra lại thông tin và thử lại.');
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto p-6 md:p-8 animate-in fade-in duration-300">
        <button 
          onClick={() => navigate(-1)} 
          className="flex items-center gap-1.5 text-slate-500 hover:text-slate-900 mb-5 transition-colors font-medium text-xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Quay lại
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-2xs overflow-hidden">
          <div className="p-6 border-b border-slate-100 bg-slate-50/70">
            <h2 className="text-xl font-bold text-slate-900">Tạo Ticket Mới</h2>
            <p className="text-slate-500 mt-1 text-xs font-normal">Gửi yêu cầu hỗ trợ mới tới đội ngũ IT Service Desk.</p>
          </div>

          {errorMessage && (
            <div className="m-6 mb-0 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2.5 text-xs text-rose-700 font-medium animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-800">Tiêu đề yêu cầu <span className="text-rose-500">*</span></label>
              <input 
                required
                type="text" 
                placeholder="Tóm tắt ngắn gọn vấn đề của bạn..." 
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500 transition-all font-normal"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-800">Mô tả chi tiết vấn đề <span className="text-rose-500">*</span></label>
              <textarea 
                required
                rows={6}
                placeholder="Mô tả chi tiết vấn đề, thiết bị, phần mềm liên quan hoặc các bước tái hiện lỗi..." 
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/15 focus:border-indigo-500 transition-all resize-none font-normal leading-relaxed"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="flex justify-end pt-2">
              <button 
                type="submit" 
                disabled={isSubmitting || !title.trim() || !description.trim()}
                className="inline-flex items-center justify-center rounded-xl font-semibold transition-all bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xs h-10 px-6 gap-2 text-xs disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                {isSubmitting ? 'Đang phân tích & tạo ticket...' : 'Gửi Yêu Cầu'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default CreateTicketPage;
