import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  GitCommit,
  GitBranch,
  RefreshCw,
  Search,
  Copy,
  Check,
  ExternalLink,
  ArrowLeft,
  Sparkles,
  Bug,
  FileText,
  Layers,
  Wrench,
  CheckCircle2,
  Calendar,
  Clock,
  Activity,
  Code2,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { commitsApi, CommitItem } from '../services/commitsApi';

const TYPE_CONFIG: Record<
  string,
  { label: string; bg: string; text: string; border: string; icon: React.ComponentType<{ className?: string }> }
> = {
  feat: {
    label: 'Tính năng mới',
    bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    text: 'text-emerald-700 dark:text-emerald-400',
    border: 'border-emerald-200 dark:border-emerald-800',
    icon: Sparkles
  },
  fix: {
    label: 'Sửa lỗi',
    bg: 'bg-rose-50 dark:bg-rose-950/30',
    text: 'text-rose-700 dark:text-rose-400',
    border: 'border-rose-200 dark:border-rose-800',
    icon: Bug
  },
  docs: {
    label: 'Tài liệu',
    bg: 'bg-sky-50 dark:bg-sky-950/30',
    text: 'text-sky-700 dark:text-sky-400',
    border: 'border-sky-200 dark:border-sky-800',
    icon: FileText
  },
  refactor: {
    label: 'Tối ưu & UI',
    bg: 'bg-purple-50 dark:bg-purple-950/30',
    text: 'text-purple-700 dark:text-purple-400',
    border: 'border-purple-200 dark:border-purple-800',
    icon: Layers
  },
  style: {
    label: 'Giao diện',
    bg: 'bg-indigo-50 dark:bg-indigo-950/30',
    text: 'text-indigo-700 dark:text-indigo-400',
    border: 'border-indigo-200 dark:border-indigo-800',
    icon: Layers
  },
  chore: {
    label: 'Cấu hình hệ thống',
    bg: 'bg-slate-100 dark:bg-slate-800',
    text: 'text-slate-700 dark:text-slate-300',
    border: 'border-slate-200 dark:border-slate-700',
    icon: Wrench
  },
  other: {
    label: 'Cập nhật',
    bg: 'bg-amber-50 dark:bg-amber-950/30',
    text: 'text-amber-700 dark:text-amber-400',
    border: 'border-amber-200 dark:border-amber-800',
    icon: Code2
  }
};

function formatRelativeTime(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHours = Math.floor(diffMin / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffSec < 60) return 'Vừa xong';
    if (diffMin < 60) return `${diffMin} phút trước`;
    if (diffHours < 24) return `${diffHours} giờ trước`;
    if (diffDays === 1) return 'Hôm qua';
    if (diffDays < 30) return `${diffDays} ngày trước`;

    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
}

function formatDateHeader(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    const today = new Date();
    const isToday =
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const isYesterday =
      date.getDate() === yesterday.getDate() &&
      date.getMonth() === yesterday.getMonth() &&
      date.getFullYear() === yesterday.getFullYear();

    if (isToday) return 'Hôm nay';
    if (isYesterday) return 'Hôm qua';

    return `Ngày ${date.toLocaleDateString('vi-VN', {
      weekday: 'long',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })}`;
  } catch {
    return 'Lịch sử phát triển';
  }
}

export const CommitsPage: React.FC = () => {
  const [selectedRepo, setSelectedRepo] = useState<string>('azmedia2006/CSKH-IT');
  const [selectedBranch, setSelectedBranch] = useState<string>('main');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('all');
  const [copiedSha, setCopiedSha] = useState<string | null>(null);

  // Fetch available repos
  const { data: reposData } = useQuery({
    queryKey: ['availableRepos'],
    queryFn: commitsApi.getRepos,
    staleTime: 5 * 60 * 1000
  });

  // Fetch commits
  const {
    data: commitsData,
    isLoading,
    isFetching,
    refetch
  } = useQuery({
    queryKey: ['commits', selectedRepo, selectedBranch],
    queryFn: () => commitsApi.getCommits(selectedRepo, selectedBranch),
    staleTime: 45 * 1000
  });

  const handleCopySha = (sha: string) => {
    navigator.clipboard.writeText(sha);
    setCopiedSha(sha);
    setTimeout(() => setCopiedSha(null), 2000);
  };

  const handleRefresh = async () => {
    await commitsApi.getCommits(selectedRepo, selectedBranch, true);
    await refetch();
  };

  const handleRepoChange = (repoId: string) => {
    setSelectedRepo(repoId);
    if (repoId === 'azmedia2006/DevSquad') {
      setSelectedBranch('Develop');
    } else {
      setSelectedBranch('main');
    }
  };

  // Filtered Commits
  const filteredCommits = useMemo(() => {
    if (!commitsData?.commits) return [];
    return commitsData.commits.filter((c) => {
      const matchSearch =
        searchQuery.trim() === '' ||
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.full_message.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.short_sha.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.author_name.toLowerCase().includes(searchQuery.toLowerCase());

      const matchType =
        filterType === 'all' ||
        (filterType === 'feat' && c.type === 'feat') ||
        (filterType === 'fix' && c.type === 'fix') ||
        (filterType === 'docs' && c.type === 'docs') ||
        (filterType === 'refactor' && (c.type === 'refactor' || c.type === 'style')) ||
        (filterType === 'chore' && (c.type === 'chore' || c.type === 'build' || c.type === 'other'));

      return matchSearch && matchType;
    });
  }, [commitsData, searchQuery, filterType]);

  // Group by Date
  const groupedCommits = useMemo(() => {
    const groups: { [key: string]: CommitItem[] } = {};
    filteredCommits.forEach((commit) => {
      const dateKey = commit.date ? commit.date.substring(0, 10) : 'unknown';
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(commit);
    });
    return groups;
  }, [filteredCommits]);

  // Statistics
  const stats = useMemo(() => {
    const list = commitsData?.commits || [];
    const featCount = list.filter((c) => c.type === 'feat').length;
    const fixCount = list.filter((c) => c.type === 'fix').length;
    const refactorCount = list.filter((c) => c.type === 'refactor' || c.type === 'style').length;
    return {
      total: list.length,
      feat: featCount,
      fix: fixCount,
      refactor: refactorCount
    };
  }, [commitsData]);

  const hasToken = typeof window !== 'undefined' && Boolean(localStorage.getItem('token'));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to={hasToken ? '/dashboard' : '/'}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-indigo-600 transition-colors px-2.5 py-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{hasToken ? 'Về Dashboard' : 'Về Trang chủ'}</span>
            </Link>

            <span className="text-slate-300">/</span>

            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">
                <GitCommit className="w-4 h-4" />
              </div>
              <span className="font-bold text-slate-800 text-sm sm:text-base">Lộ Trình & Commits</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={handleRefresh}
              disabled={isFetching}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 active:scale-95 transition-all shadow-xs cursor-pointer disabled:opacity-60"
              title="Đồng bộ lại commit mới nhất từ GitHub"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${isFetching ? 'animate-spin text-indigo-600' : ''}`} />
              <span className="hidden sm:inline">Đồng bộ GitHub</span>
            </button>

            <a
              href={`https://github.com/${selectedRepo}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-xs"
            >
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
              <span className="hidden sm:inline">Xem GitHub</span>
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </a>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-indigo-900 via-slate-900 to-slate-950 text-white p-6 sm:p-8 shadow-xl border border-indigo-950">
          <div className="relative z-10 max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>GitHub Live Synchronized</span>
              <span className="text-emerald-500/60">•</span>
              <span>Thời gian thực</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight">
              Lộ Trình & Lịch Sử Bản Giao
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              Theo dõi trực quan mọi bước phát triển, tính năng mới ra mắt, và các bản vá lỗi được đẩy lên mã nguồn GitHub.
            </p>

            {/* Quick Repo Switcher */}
            <div className="pt-2 flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-400 font-medium">Kho lưu trữ:</span>
              {(reposData?.repos || [
                { id: 'azmedia2006/CSKH-IT', name: 'CSKH-IT (Chính)', default_branch: 'main' },
                { id: 'azmedia2006/DevSquad', name: 'DevSquad (TMS)', default_branch: 'Develop' }
              ]).map((repo) => (
                <button
                  key={repo.id}
                  onClick={() => handleRepoChange(repo.id)}
                  className={`text-xs px-3 py-1.5 rounded-xl font-semibold cursor-pointer transition-all ${
                    selectedRepo === repo.id
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-white/10 hover:bg-white/15 text-slate-200'
                  }`}
                >
                  {repo.name}
                </button>
              ))}
            </div>
          </div>

          {/* Decorative Background Glow */}
          <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <GitCommit className="w-5 h-5" />
            </div>
            <div>
              <div className="text-lg sm:text-xl font-bold text-slate-900">{stats.total}</div>
              <div className="text-[11px] text-slate-500 font-medium">Tổng commits</div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="text-lg sm:text-xl font-bold text-emerald-700">{stats.feat}</div>
              <div className="text-[11px] text-slate-500 font-medium">Tính năng mới</div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <Bug className="w-5 h-5" />
            </div>
            <div>
              <div className="text-lg sm:text-xl font-bold text-rose-700">{stats.fix}</div>
              <div className="text-[11px] text-slate-500 font-medium">Bản vá lỗi</div>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="text-lg sm:text-xl font-bold text-purple-700">{stats.refactor}</div>
              <div className="text-[11px] text-slate-500 font-medium">Tối ưu & UI</div>
            </div>
          </div>
        </div>

        {/* Filter Controls & Search */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm commit theo từ khóa, mã SHA, tác giả..."
                className="w-full pl-9 pr-4 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-indigo-500 focus:bg-white transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  Xóa
                </button>
              )}
            </div>

            {/* Branch Switcher Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-xl text-xs font-semibold text-slate-700 shrink-0">
              <GitBranch className="w-3.5 h-3.5 text-indigo-600" />
              <span>Nhánh:</span>
              <span className="font-mono text-indigo-700 font-bold bg-white px-2 py-0.5 rounded border border-slate-200">
                {selectedBranch}
              </span>
            </div>
          </div>

          {/* Filter Categories */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-semibold text-slate-400 mr-1">Bộ lọc:</span>
            {[
              { id: 'all', label: 'Tất cả' },
              { id: 'feat', label: '✨ Tính năng' },
              { id: 'fix', label: '🐛 Sửa lỗi' },
              { id: 'refactor', label: '🎨 Tối ưu/UI' },
              { id: 'docs', label: '📚 Tài liệu' },
              { id: 'chore', label: '⚙️ Cấu hình' }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setFilterType(t.id)}
                className={`text-xs px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                  filterType === t.id
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Commits Timeline */}
        {isLoading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <div className="w-8 h-8 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm font-semibold text-slate-700">Đang đồng bộ commit từ GitHub...</p>
            <p className="text-xs text-slate-400">Dữ liệu được cập nhật trực tiếp theo thời gian thực.</p>
          </div>
        ) : filteredCommits.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto text-xl font-bold">
              🔍
            </div>
            <h3 className="text-base font-bold text-slate-800">Không tìm thấy commit phù hợp</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Thử xóa từ khóa tìm kiếm hoặc chọn bộ lọc "Tất cả" để xem toàn bộ lịch sử bản giao.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setFilterType('all');
              }}
              className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold cursor-pointer"
            >
              Xem tất cả commit
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            {Object.entries(groupedCommits).map(([dateKey, commitsInGroup]) => (
              <div key={dateKey} className="space-y-3">
                {/* Date Header Pill */}
                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-200/80 text-slate-700 text-xs font-semibold">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" />
                    <span>{formatDateHeader(dateKey)}</span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-500 font-normal">{commitsInGroup.length} commit</span>
                  </div>
                  <div className="flex-1 h-px bg-slate-200" />
                </div>

                {/* Timeline Cards */}
                <div className="relative pl-6 sm:pl-8 space-y-3.5 before:absolute before:left-[11px] sm:before:left-[15px] before:top-2 before:bottom-2 before:w-0.5 before:bg-indigo-100">
                  {commitsInGroup.map((c) => {
                    const typeConfig = TYPE_CONFIG[c.type] || TYPE_CONFIG.other;
                    const IconComp = typeConfig.icon;

                    return (
                      <div key={c.sha} className="relative group">
                        {/* Connecting Dot */}
                        <div className="absolute -left-6 sm:-left-8 top-4 w-3.5 h-3.5 rounded-full bg-white border-2 border-indigo-600 group-hover:scale-125 transition-transform shadow-xs" />

                        {/* Commit Box */}
                        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 hover:border-indigo-300 hover:shadow-md transition-all">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div className="space-y-1.5 flex-1 min-w-0">
                              {/* Badges row */}
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold border ${typeConfig.bg} ${typeConfig.text} ${typeConfig.border}`}
                                >
                                  <IconComp className="w-3 h-3" />
                                  <span>{typeConfig.label}</span>
                                </span>

                                {c.scope && (
                                  <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px] font-semibold">
                                    {c.scope}
                                  </span>
                                )}

                                <span className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  <span>{formatRelativeTime(c.date)}</span>
                                </span>
                              </div>

                              {/* Title */}
                              <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug group-hover:text-indigo-600 transition-colors">
                                {c.title}
                              </h4>

                              {/* Extra message lines if available */}
                              {c.full_message && c.full_message.trim() !== c.title && (
                                <p className="text-xs text-slate-500 line-clamp-2 whitespace-pre-line font-mono bg-slate-50 p-2 rounded-lg border border-slate-100">
                                  {c.full_message.replace(c.title, '').trim()}
                                </p>
                              )}
                            </div>

                            {/* Author & Commit SHA action */}
                            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                              <div className="flex items-center gap-2">
                                {c.author_avatar ? (
                                  <img
                                    src={c.author_avatar}
                                    alt={c.author_name}
                                    className="w-5 h-5 rounded-full object-cover border border-slate-200"
                                    onError={(e) => {
                                      (e.target as HTMLElement).style.display = 'none';
                                    }}
                                  />
                                ) : (
                                  <div className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 font-bold text-[10px] flex items-center justify-center">
                                    {c.author_name.charAt(0).toUpperCase()}
                                  </div>
                                )}
                                <span className="text-xs font-semibold text-slate-700">{c.author_name}</span>
                              </div>

                              {/* Action buttons */}
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => handleCopySha(c.sha)}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono text-[11px] font-medium transition-colors cursor-pointer"
                                  title="Copy Commit SHA"
                                >
                                  {copiedSha === c.sha ? (
                                    <>
                                      <Check className="w-3 h-3 text-emerald-600" />
                                      <span className="text-emerald-700">Copied</span>
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3 h-3 text-slate-400" />
                                      <span>{c.short_sha}</span>
                                    </>
                                  )}
                                </button>

                                <a
                                  href={c.html_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors"
                                  title="Xem commit này trên GitHub"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-500 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Đồng bộ chính thức từ GitHub Repository: <code className="font-semibold text-slate-700">{selectedRepo}</code></span>
          </div>
          <div>
            <span>Cập nhật lúc: {commitsData?.synced_at ? new Date(commitsData.synced_at).toLocaleTimeString('vi-VN') : 'Đang cập nhật'}</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default CommitsPage;
