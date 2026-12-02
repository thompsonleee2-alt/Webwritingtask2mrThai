import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const raw = error instanceof Error ? error.message : String(error);
    let friendly = 'Đã xảy ra sự cố kết nối dữ liệu đám mây. Vui lòng tải lại trang.';
    if (raw.includes('Missing or insufficient permissions')) {
      friendly =
        'Phiên truy cập Firebase chưa đủ quyền hoặc đã hết hạn. Vui lòng tải lại trang và đăng nhập lại bằng Google.';
    } else if (raw.includes('Quota exceeded')) {
      friendly =
        'Hệ thống lưu trữ đám mây tạm chạm giới hạn miễn phí trong ngày và sẽ tự mở lại vào ngày mai.';
    }
    return { hasError: true, message: friendly };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo): void {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FFFDF9] p-6">
          <div className="w-full max-w-md rounded-3xl border border-rose-200 bg-white p-7 text-center shadow-lg">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-xl font-extrabold text-slate-900">
              Không thể đồng bộ dữ liệu
            </h2>
            <p className="mt-2 text-sm font-medium leading-relaxed text-slate-700">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-teal-800 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Tải lại ứng dụng</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
