import React, { useEffect, useState } from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { Cloud, Lock, ShieldCheck, X } from 'lucide-react';
import { auth, googleProvider, OWNER_FIREBASE_EMAIL } from '../firebase';
import type { OwnerSessionInfo } from '../types';
import { isApiUnavailableError, parseJsonResponse } from '../utils/safeFetch';
import { localAdminLogin } from '../utils/localLearnerStore';

interface OwnerPortalModalProps {
  open: boolean;
  defaultEmail?: string;
  noticeMessage?: string;
  onClose: () => void;
  onSuccess: (token: string, owner: OwnerSessionInfo) => void;
}

export const OwnerPortalModal: React.FC<OwnerPortalModalProps> = ({
  open,
  defaultEmail,
  noticeMessage,
  onClose,
  onSuccess,
}) => {
  const [email, setEmail] = useState(defaultEmail || '');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setError('');
      setPassword('');
      if (defaultEmail) {
        setEmail(defaultEmail);
      }
    }
  }, [open, defaultEmail]);

  if (!open) return null;

  const handleGoogleOwnerLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const signedEmail = (cred.user.email || '').trim().toLowerCase();
      if (signedEmail !== OWNER_FIREBASE_EMAIL || !cred.user.emailVerified) {
        await signOut(auth).catch(() => {});
        throw new Error(
          `Tài khoản Google (${cred.user.email || 'không xác định'}) không khớp email Chính chủ (${OWNER_FIREBASE_EMAIL}).`
        );
      }

      try {
        const idToken = await cred.user.getIdToken();
        const res = await fetch('/api/admin/firebase-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken }),
        });
        const data = await parseJsonResponse<{
          token?: string;
          owner?: OwnerSessionInfo;
          error?: string;
        }>(res);
        if (!res.ok || !data.token || !data.owner) {
          throw new Error(data.error || 'Không thể xác thực Google Chính chủ với máy chủ.');
        }
        onSuccess(data.token, data.owner);
        return;
      } catch (apiErr) {
        if (!isApiUnavailableError(apiErr)) {
          throw apiErr;
        }
      }

      onSuccess(`firebase-owner-${cred.user.uid}`, {
        fullName: 'Lê Quốc Thái',
        email: 'Thompsonleee2@gmail.com',
        role: 'owner',
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Không thể đăng nhập Google Chính chủ. Vui lòng thử lại.'
      );
    } finally {
      setLoading(false);
    }
  };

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

        {noticeMessage && (
          <div className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-bold leading-relaxed text-amber-950">
            {noticeMessage}
          </div>
        )}

        <div className="mt-5 rounded-2xl border border-teal-200 bg-teal-50/75 p-4">
          <div className="text-xs font-bold text-teal-950">
            Đồng bộ Real-time từ mọi thiết bị (Khuyên dùng)
          </div>
          <p className="mt-1 text-xs font-medium text-slate-700">
            Đăng nhập bằng tài khoản Google Chính chủ (<strong>Thompsonleee2@gmail.com</strong>) để xem toàn bộ học viên từ mọi địa điểm theo thời gian thực.
          </p>
          <button
            type="button"
            disabled={loading}
            onClick={handleGoogleOwnerLogin}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-800 disabled:opacity-60 cursor-pointer"
          >
            <Cloud className="h-4 w-4" />
            <span>{loading ? 'Đang xác thực Google...' : 'Đăng nhập nhanh bằng Google Chính chủ'}</span>
          </button>
        </div>

        <div className="my-4 flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-slate-400">
          <div className="h-px flex-1 bg-violet-200" />
          <span>Hoặc dùng mật khẩu định danh</span>
          <div className="h-px flex-1 bg-violet-200" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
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
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 py-3 text-[15px] font-bold text-white shadow-sm transition hover:bg-violet-800 disabled:opacity-60 cursor-pointer"
          >
            <Lock className="h-4 w-4" />
            <span>{loading ? 'Đang xác thực...' : 'Mở Cổng Quản Trị Chính Chủ'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
