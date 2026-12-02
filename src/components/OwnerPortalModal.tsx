import React, { useState } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import type { OwnerSessionInfo } from '../types';
import { isApiUnavailableError, parseJsonResponse } from '../utils/safeFetch';
import { localAdminLogin } from '../utils/localLearnerStore';

interface OwnerPortalModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (token: string, owner: OwnerSessionInfo) => void;
}

export const OwnerPortalModal: React.FC<OwnerPortalModalProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Vui lòng nhập Email và Mật khẩu định danh Chính chủ.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await parseJsonResponse<{
        token?: string;
        owner?: OwnerSessionInfo;
        error?: string;
      }>(res);
      if (!res.ok || !data.token || !data.owner) {
        throw new Error(data.error || 'Đăng nhập Chính chủ thất bại.');
      }
      setPassword('');
      onSuccess(data.token, data.owner);
    } catch (err) {
      if (isApiUnavailableError(err)) {
        try {
          const fallbackSession = await localAdminLogin(email.trim(), password);
          setPassword('');
          onSuccess(fallbackSession.token, fallbackSession.owner);
          return;
        } catch (authErr) {
          setError(
            authErr instanceof Error
              ? authErr.message
              : 'Email hoặc mật khẩu định danh Chính chủ không chính xác.'
          );
          return;
        }
      }
      setError(err instanceof Error ? err.message : 'Lỗi xác thực Chính chủ.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-3xl border border-violet-200 bg-[#FFFDF9] p-7 shadow-2xl animate-gentle-pop">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-violet-900">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Cổng Quản Trị Chính Chủ</span>
            </span>
            <h3 className="mt-2 text-xl font-extrabold text-slate-900">
              Xác thực Giáo viên/người sở hữu Lê Quốc Thái
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-sm font-bold text-indigo-950" htmlFor="owner-email">
              Email Chính chủ
            </label>
            <input
              id="owner-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Thompsonleee2@gmail.com"
              className="mt-1.5 w-full rounded-2xl border border-violet-200 bg-white px-4 py-3 text-[15px] font-medium text-slate-900 outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-100"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-indigo-950" htmlFor="owner-pass">
              Mật khẩu định danh
            </label>
            <input
              id="owner-pass"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu định danh..."
              className="mt-1.5 w-full rounded-2xl border border-violet-200 bg-white px-4 py-3 text-[15px] font-medium text-slate-900 outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-100"
            />
          </div>

          {error && (
            <div className="rounded-2xl border border-rose-300 bg-rose-100 px-4 py-3 text-sm font-semibold text-rose-900">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 py-3.5 text-[15px] font-bold text-white shadow-sm transition hover:bg-violet-800 disabled:opacity-60 cursor-pointer"
          >
            <Lock className="h-4 w-4" />
            <span>{loading ? 'Đang xác thực...' : 'Mở Cổng Quản Trị Chính Chủ'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
