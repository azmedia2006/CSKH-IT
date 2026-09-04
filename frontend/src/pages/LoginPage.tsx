import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../services/authApi';
import { Mail, Lock, ArrowRight, ShieldCheck, Eye, EyeOff } from 'lucide-react';

export const LoginPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: async (data) => {
      localStorage.setItem('token', data.access_token);
      try {
        const user = await authApi.getCurrentUser();
        if (user?.role_name === 'REQUESTER') {
          navigate('/tickets');
        } else {
          navigate('/dashboard');
        }
      } catch {
        navigate('/dashboard');
      }
    },
    onError: (err: any) => {
      console.error('Login error:', err);
      setError(err.response?.data?.detail || 'Email hoặc mật khẩu không chính xác.');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    loginMutation.mutate({ email, password });
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center relative overflow-hidden px-4 bg-slate-950 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: `url('/login-bg.jpg')` }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs" />

      {/* Login Card exactly as original */}
      <div className="w-full max-w-[420px] p-7 sm:p-8 bg-white border border-slate-200 rounded-xl shadow-2xs relative z-10 animate-in fade-in duration-300">
        {/* Header Branding */}
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="mb-3 group cursor-pointer">
            <img 
              src="/avatar/AI_support.png" 
              alt="AI Support Logo" 
              className="w-14 h-14 object-contain drop-shadow-sm group-hover:scale-105 transition-transform" 
            />
          </div>

          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            IT Service Desk
          </h1>
          <p className="text-slate-500 text-xs mt-1 flex items-center gap-1.5 font-normal">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Hệ thống quản lý hỗ trợ khách hàng
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium animate-in slide-in-from-top-1 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0"></div>
              {error}
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700">Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type="email"
                required
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 transition-all font-normal"
                placeholder="example@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700">Mật khẩu</label>
              <Link 
                to="/forgot-password" 
                className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold hover:underline"
              >
                Quên mật khẩu?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                className="w-full pl-9 pr-10 py-2 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-lg text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 transition-all font-normal"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-0.5 rounded cursor-pointer"
                title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="w-full mt-2 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-2xs disabled:opacity-70 cursor-pointer text-xs"
          >
            {loginMutation.isPending ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>Đăng nhập <ArrowRight className="w-3.5 h-3.5" /></>
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-500">
          Chưa có tài khoản? <Link to="/register" className="text-indigo-600 hover:text-indigo-700 font-semibold hover:underline">Đăng ký ngay</Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

