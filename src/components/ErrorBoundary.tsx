import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'حدث خطأ غير متوقع.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          className="min-h-screen bg-[#FBF8F3] text-[#231B16] flex items-center justify-center p-6"
        >
          <div className="max-w-lg w-full bg-white border border-[#EDE5D8] p-8 text-center shadow-sm">
            <h2 className="font-display text-3xl text-[#6E2133] mb-3">
              عذراً، حدث خلل مؤقت
            </h2>
            <p className="text-sm text-[#5C4F43] leading-relaxed mb-6">
              واجهت المنصة خطأ غير متوقع أثناء عرض هذا القسم. يمكنك إعادة تحميل الصفحة للمتابعة بسلاسة.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#6E2133] text-[#FBF8F3] text-sm font-medium hover:bg-[#541625] transition-colors cursor-pointer"
            >
              إعادة تحميل المنصة
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
