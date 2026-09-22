import { formatErrorMessage } from '../utils/formatError';
import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Navigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Layout } from '../components/Layout';
import { FullScreenLoader } from '../components/FullScreenLoader';
import { api } from '../services/api';
import { authApi } from '../services/authApi';
import { 
  Users, UserCheck, ShieldCheck, Mail, Building2, 
  Search, Plus, MoreVertical, Ticket as TicketIcon, CheckCircle2,
  Lock, Unlock, Key, Trash2, Edit3, X, Check, AlertCircle, Phone, RefreshCw
} from 'lucide-react';

interface UserItem {
  id: string;
  email: string;
  full_name: string | null;
  role_name?: string;
  is_active: boolean;
  department?: string;
  phone_number?: string;
  ticket_count?: number;
}

export const CustomersPage = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('ALL');
  const [roleFilter, setRoleFilter] = useState('ALL');

  // Menu popover state
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserItem | null>(null);
  const [resettingPasswordUser, setResettingPasswordUser] = useState<UserItem | null>(null);
  const [newPasswordVal, setNewPasswordVal] = useState('');

  // Form states for Add User
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('User@123');
  const [newRole, setNewRole] = useState('REQUESTER');
  const [newDepartment, setNewDepartment] = useState('Kế toán');
  const [newPhone, setNewPhone] = useState('');

  // Notice
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setNotice({ message, type });
    setTimeout(() => setNotice(null), 3500);
  };

  const cachedRole = localStorage.getItem('user_role');
  const { data: currentUser, isLoading: isUserLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      const u = await authApi.getCurrentUser();
      if (u?.role_name) {
        localStorage.setItem('user_role', u.role_name);
      }
      return u;
    },
    staleTime: 5 * 60 * 1000
  });

  const userRole = currentUser?.role_name || cachedRole || '';
  if (userRole === 'REQUESTER') {
    return <Navigate to="/tickets" replace />;
  }

  const [avatarVersion, setAvatarVersion] = useState(0);

  useEffect(() => {
    const handleAvatarChange = () => setAvatarVersion(v => v + 1);
    window.addEventListener('avatarChanged', handleAvatarChange);
    window.addEventListener('storage', handleAvatarChange);
    return () => {
      window.removeEventListener('avatarChanged', handleAvatarChange);
      window.removeEventListener('storage', handleAvatarChange);
    };
  }, []);

  const getUserAvatar = (user: UserItem, idx: number) => {
    // If it's the current logged in user or admin account
    const isCurrent = (currentUser && (user.id === currentUser.id || user.email === currentUser.email)) || user.email === 'admin@cskh.vn';
    if (isCurrent) {
      const saved = localStorage.getItem('user_avatar');
      if (saved) return saved;
    }
    const userCustom = localStorage.getItem(`user_avatar_${user.id}`);
    if (userCustom) return userCustom;

    // Deterministic avatar for other users
    const sum = (user.email || user.full_name || 'U').split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
    const avatarIndex = (sum % 39) + 1;
    return `/avatar/${String(avatarIndex).padStart(2, '0')}.jpg`;
  };

  // Close 3-dot dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.user-action-menu')) {
        setActiveMenuId(null);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  // Fetch Users
  const { data: users = [], isLoading } = useQuery<UserItem[]>({
    queryKey: ['usersList'],
    queryFn: async () => {
      const res = await api.get('/users/');
      return res.data;
    }
  });

  // Create User Mutation
  const createUserMutation = useMutation({
    mutationFn: async (payload: any) => {
      const res = await api.post('/users/', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['usersList'] });
      setShowAddModal(false);
      setNewFullName('');
      setNewEmail('');
      setNewPassword('User@123');
      setNewPhone('');
      showToast('Đã thêm người dùng mới thành công!');
    },
    onError: (err: any) => {
      showToast(formatErrorMessage(err, 'Thêm người dùng thất bại'), 'error');
    }
  });

  // Update User Mutation
  const updateUserMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: any }) => {
      const res = await api.put(`/users/${id}`, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['usersList'] });
      setEditingUser(null);
      setResettingPasswordUser(null);
      setNewPasswordVal('');
      showToast('Cập nhật thông tin người dùng thành công!');
    },
    onError: (err: any) => {
      showToast(formatErrorMessage(err, 'Cập nhật thất bại'), 'error');
    }
  });

  // Delete User Mutation
  const deleteUserMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/users/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['usersList'] });
      showToast('Đã xóa người dùng khỏi hệ thống.');
    },
    onError: (err: any) => {
      showToast(formatErrorMessage(err, 'Xóa người dùng thất bại'), 'error');
    }
  });

  const handleToggleActive = (user: UserItem) => {
    setActiveMenuId(null);
    if (user.email === 'admin@cskh.vn') {
      alert('Đây là tài khoản Quản trị viên tổng (Super Admin), không thể khóa tài khoản này!');
      return;
    }
    updateUserMutation.mutate({
      id: user.id,
      payload: { is_active: !user.is_active }
    });
  };

  const handleDeleteUser = (user: UserItem) => {
    setActiveMenuId(null);
    if (window.confirm(`Bạn có chắc chắn muốn xóa người dùng "${user.full_name || user.email}"?`)) {
      deleteUserMutation.mutate(user.id);
    }
  };

  const handleCreateUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail || !newPassword || !newFullName) {
      showToast('Vui lòng điền đầy đủ các thông tin bắt buộc.', 'error');
      return;
    }
    createUserMutation.mutate({
      email: newEmail.trim(),
      password: newPassword.trim(),
      full_name: newFullName.trim(),
      role_name: newRole,
      department: newDepartment,
      phone_number: newPhone.trim() || undefined,
      is_active: true
    });
  };

  const handleEditUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    if (editingUser.email === 'admin@cskh.vn' && !editingUser.is_active) {
      alert('Đây là tài khoản Quản trị viên tổng (Super Admin), không thể khóa tài khoản này!');
      return;
    }
    updateUserMutation.mutate({
      id: editingUser.id,
      payload: {
        full_name: editingUser.full_name,
        role_name: editingUser.role_name,
        department: editingUser.department,
        phone_number: editingUser.phone_number,
        is_active: editingUser.is_active
      }
    });
  };

  const handleResetPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resettingPasswordUser || !newPasswordVal.trim()) return;
    if (newPasswordVal.length < 6) {
      showToast('Mật khẩu mới phải có tối thiểu 6 ký tự.', 'error');
      return;
    }
    updateUserMutation.mutate({
      id: resettingPasswordUser.id,
      payload: {
        new_password: newPasswordVal.trim()
      }
    });
  };

  // Filter users
  const filteredUsers = users.filter((u) => {
    const matchesSearch = (u.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                          u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = departmentFilter === 'ALL' || (u.department && u.department.includes(departmentFilter));
    const matchesRole = roleFilter === 'ALL' || u.role_name === roleFilter;
    return matchesSearch && matchesDept && matchesRole;
  });

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case 'ADMIN':
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">Admin</span>;
      case 'TEAM_LEAD':
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">Team Lead</span>;
      case 'SUPPORT_AGENT':
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">Support Agent</span>;
      case 'REQUESTER':
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Requester</span>;
      default:
        return <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">User</span>;
    }
  };

  return (
    <Layout>
      
      <div className="w-full p-6 md:p-8 space-y-6 animate-in fade-in duration-200">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Quản lý Khách hàng & Người dùng
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Danh sách tài khoản nội bộ, phân quyền vai trò và quản lý trạng thái hoạt động.
            </p>
          </div>

          <button 
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xs transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm Người dùng</span>
          </button>
        </div>

        {/* Global Toast Notice */}
        {notice && (
          <div className={`p-3.5 rounded-lg text-xs font-medium flex items-center justify-between gap-3 shadow-2xs animate-in slide-in-from-top duration-150 ${
            notice.type === 'error'
              ? 'bg-rose-50 border border-rose-200 text-rose-800'
              : 'bg-emerald-50 border border-emerald-200 text-emerald-800'
          }`}>
            <div className="flex items-center gap-2">
              {notice.type === 'error' ? <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" /> : <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
              <span>{notice.message}</span>
            </div>
            <button onClick={() => setNotice(null)} className="text-slate-400 hover:text-slate-600 font-bold p-1">✕</button>
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between text-slate-500 mb-1">
              <span className="text-xs font-medium text-slate-500">Tổng Người dùng</span>
              <Users className="w-4 h-4 text-slate-400" />
            </div>
            <div className="text-2xl font-bold text-slate-900">{users.length}</div>
            <p className="text-[11px] text-slate-400 mt-0.5">Tài khoản trong hệ thống</p>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-emerald-700">Đang hoạt động</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            </div>
            <div className="text-2xl font-bold text-emerald-600">
              {users.filter(u => u.is_active).length}
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">Sẵn sàng đăng nhập</p>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-indigo-700">Support Agent & Lead</span>
              <ShieldCheck className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="text-2xl font-bold text-indigo-600">
              {users.filter(u => u.role_name === 'SUPPORT_AGENT' || u.role_name === 'TEAM_LEAD').length}
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">Kỹ thuật viên trực hỗ trợ</p>
          </div>

          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-2xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-amber-700">Tài khoản tạm ngưng</span>
              <Lock className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-bold text-amber-600">
              {users.filter(u => !u.is_active).length}
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">Tạm dừng truy cập</p>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <input 
              type="text" 
              placeholder="Tìm theo họ tên, email..." 
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-colors font-normal"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex w-full md:w-auto items-center gap-2">
            <select 
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option value="ALL">Tất cả phòng ban</option>
              <option value="IT">IT Support & System</option>
              <option value="Kế toán">Kế toán & Tài chính</option>
              <option value="Marketing">Marketing & PR</option>
              <option value="Kinh doanh">Kinh doanh (Sales)</option>
              <option value="Nhân sự">Nhân sự & Hành chính</option>
              <option value="Ban Giám Đốc">Ban Giám Đốc</option>
            </select>

            <select 
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="ALL">Tất cả vai trò</option>
              <option value="ADMIN">Admin</option>
              <option value="TEAM_LEAD">Team Lead</option>
              <option value="SUPPORT_AGENT">Support Agent</option>
              <option value="REQUESTER">Requester</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="overflow-x-auto min-h-[340px]">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <tr>
                  <th className="px-4 py-3">Người dùng</th>
                  <th className="px-4 py-3">Phòng ban</th>
                  <th className="px-4 py-3">Vai trò</th>
                  <th className="px-4 py-3">Số điện thoại</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-normal">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400">
                      <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-600" />
                      Đang tải danh sách người dùng...
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400">
                      Không tìm thấy người dùng phù hợp với bộ lọc.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user, idx) => {
                    const isMenuOpen = activeMenuId === user.id;
                    const isNearBottom = idx >= Math.max(0, filteredUsers.length - 2);

                    return (
                      <tr key={user.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img 
                              src={getUserAvatar(user, idx)} 
                              alt={user.full_name || user.email} 
                              key={`${user.id}-${avatarVersion}`}
                              className="w-8 h-8 rounded-full object-cover border border-slate-200 shadow-2xs shrink-0 bg-slate-100"
                              onError={(e) => {
                                const target = e.currentTarget;
                                target.style.display = 'none';
                                const fallback = target.nextElementSibling as HTMLElement;
                                if (fallback) fallback.style.display = 'flex';
                              }}
                            />
                            <div className="hidden w-8 h-8 rounded-full bg-indigo-600 items-center justify-center font-bold text-xs text-white shrink-0">
                              {(user.full_name || user.email)[0].toUpperCase()}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900">
                                {user.full_name || 'Người dùng'}
                              </div>
                              <div className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                                <Mail className="w-3 h-3" /> {user.email}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3">
                          <span className="flex items-center gap-1.5 text-slate-700 font-medium">
                            <Building2 className="w-3.5 h-3.5 text-slate-400" />
                            {user.department || 'Chung'}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          {getRoleBadge(user.role_name)}
                        </td>

                        <td className="px-4 py-3 text-slate-600 font-mono text-[11px]">
                          {user.phone_number || '—'}
                        </td>

                        <td className="px-4 py-3">
                          {user.is_active ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Đang hoạt động
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span> Tạm khóa
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3 text-right relative user-action-menu">
                          <button 
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveMenuId(isMenuOpen ? null : user.id);
                            }}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              isMenuOpen 
                                ? 'bg-slate-200 text-slate-900' 
                                : 'hover:bg-slate-100 text-slate-400 hover:text-slate-700'
                            }`}
                            title="Thao tác"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </button>

                          {/* 3-DOT ACTION POPOVER MENU (UP/DOWN AWARE) */}
                          {isMenuOpen && (
                            <div className={`absolute right-4 w-44 rounded-xl border border-slate-200 bg-white shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-150 text-left ${
                              isNearBottom ? 'bottom-full mb-1' : 'top-full mt-1'
                            }`}>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveMenuId(null);
                                  setEditingUser({ ...user });
                                }}
                                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                                <span>Chỉnh sửa hồ sơ</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setActiveMenuId(null);
                                  setResettingPasswordUser(user);
                                  setNewPasswordVal('');
                                }}
                                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors cursor-pointer"
                              >
                                <Key className="w-3.5 h-3.5 text-slate-500" />
                                <span>Đổi mật khẩu</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleToggleActive(user)}
                                className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors cursor-pointer"
                              >
                                {user.is_active ? (
                                  <>
                                    <Lock className="w-3.5 h-3.5 text-amber-500" />
                                    <span>Khóa tài khoản</span>
                                  </>
                                ) : (
                                  <>
                                    <Unlock className="w-3.5 h-3.5 text-emerald-500" />
                                    <span>Mở khóa tài khoản</span>
                                  </>
                                )}
                              </button>

                              <div className="pt-1 mt-1 border-t border-slate-100">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteUser(user)}
                                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Xóa người dùng</span>
                                </button>
                              </div>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* MODAL 1: ADD USER USING PORTAL */}
        {showAddModal && createPortal(
          <div className="fixed inset-0 z-[9999] bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4 flex flex-col animate-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-bold text-sm text-slate-900">Thêm Người dùng / Thành viên Mới</h3>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateUserSubmit} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Họ và tên *</label>
                  <input
                    type="text"
                    required
                    value={newFullName}
                    onChange={(e) => setNewFullName(e.target.value)}
                    placeholder="Họ và tên của bạn"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Email đăng nhập *</label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="user@company.vn"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Mật khẩu ban đầu *</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Tối thiểu 6 ký tự"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">Vai trò phân quyền</label>
                    <select
                      value={newRole}
                      onChange={(e) => setNewRole(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                    >
                      <option value="REQUESTER">Requester (Người dùng)</option>
                      <option value="SUPPORT_AGENT">Support Agent (Kỹ thuật viên)</option>
                      <option value="TEAM_LEAD">Team Lead (Trưởng nhóm)</option>
                      <option value="ADMIN">Admin (Quản trị viên)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">Phòng ban</label>
                    <select
                      value={newDepartment}
                      onChange={(e) => setNewDepartment(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                    >
                      <option value="IT">IT Support</option>
                      <option value="Kế toán">Kế toán & Tài chính</option>
                      <option value="Marketing">Marketing & PR</option>
                      <option value="Kinh doanh">Kinh doanh (Sales)</option>
                      <option value="Nhân sự">Nhân sự & Hành chính</option>
                      <option value="Ban Giám Đốc">Ban Giám Đốc</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Số điện thoại liên hệ</label>
                  <input
                    type="text"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="0987 654 321"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={createUserMutation.isPending}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {createUserMutation.isPending ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                    <span>Lưu người dùng</span>
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

        {/* MODAL 2: EDIT USER USING PORTAL */}
        {editingUser && createPortal(
          <div className="fixed inset-0 z-[9999] bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4 flex flex-col animate-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-bold text-sm text-slate-900">Chỉnh sửa thông tin người dùng</h3>
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleEditUserSubmit} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Họ và tên</label>
                  <input
                    type="text"
                    required
                    value={editingUser.full_name || ''}
                    onChange={(e) => setEditingUser({ ...editingUser, full_name: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Email (Cố định)</label>
                  <input
                    type="email"
                    disabled
                    value={editingUser.email}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-500 cursor-not-allowed"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">Vai trò</label>
                    <select
                      value={editingUser.role_name || 'REQUESTER'}
                      onChange={(e) => setEditingUser({ ...editingUser, role_name: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                    >
                      <option value="REQUESTER">Requester</option>
                      <option value="SUPPORT_AGENT">Support Agent</option>
                      <option value="TEAM_LEAD">Team Lead</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">Phòng ban</label>
                    <select
                      value={editingUser.department || 'IT'}
                      onChange={(e) => setEditingUser({ ...editingUser, department: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                    >
                      <option value="IT">IT Support</option>
                      <option value="Kế toán">Kế toán & Tài chính</option>
                      <option value="Marketing">Marketing & PR</option>
                      <option value="Kinh doanh">Kinh doanh (Sales)</option>
                      <option value="Nhân sự">Nhân sự & Hành chính</option>
                      <option value="Ban Giám Đốc">Ban Giám Đốc</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Số điện thoại</label>
                  <input
                    type="text"
                    value={editingUser.phone_number || ''}
                    onChange={(e) => setEditingUser({ ...editingUser, phone_number: e.target.value })}
                    placeholder="0987 654 321"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div>
                    <p className="text-xs font-semibold text-slate-800">Trạng thái kích hoạt</p>
                    <p className="text-[11px] text-slate-500">Cho phép người dùng đăng nhập hệ thống.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={editingUser.is_active}
                    onChange={(e) => setEditingUser({ ...editingUser, is_active: e.target.checked })}
                    className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setEditingUser(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={updateUserMutation.isPending}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {updateUserMutation.isPending ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                    <span>Lưu cập nhật</span>
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}

        {/* MODAL 3: RESET PASSWORD USING PORTAL */}
        {resettingPasswordUser && createPortal(
          <div className="fixed inset-0 z-[9999] bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full p-6 space-y-4 flex flex-col animate-in zoom-in-95 duration-150">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-bold text-sm text-slate-900">Đổi mật khẩu tài khoản</h3>
                <button
                  type="button"
                  onClick={() => setResettingPasswordUser(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleResetPasswordSubmit} className="space-y-3.5">
                <p className="text-xs text-slate-600">
                  Thiết lập lại mật khẩu đăng nhập mới cho người dùng <strong className="text-slate-900">{resettingPasswordUser.full_name || resettingPasswordUser.email}</strong>.
                </p>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">Mật khẩu mới *</label>
                  <input
                    type="password"
                    required
                    value={newPasswordVal}
                    onChange={(e) => setNewPasswordVal(e.target.value)}
                    placeholder="Tối thiểu 6 ký tự"
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setResettingPasswordUser(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={updateUserMutation.isPending}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {updateUserMutation.isPending ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                    <span>Cập nhật mật khẩu</span>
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

export default CustomersPage;
