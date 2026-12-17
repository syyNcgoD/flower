import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          style={{
            minHeight: '100dvh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            background: '#FFF9F1',
            color: '#34483C',
            textAlign: 'center',
            fontFamily: 'Vazirmatn, Tahoma, sans-serif',
            gap: '1rem',
          }}
        >
          <h1 style={{ margin: 0, fontWeight: 400, fontSize: '1.5rem' }}>
            باغ آتنا در حال تازه‌سازی است
          </h1>
          <p style={{ margin: 0, opacity: 0.8 }}>
            لطفاً یک بار صفحه را دوباره بارگذاری کن تا باغ با آرامش برگردد.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              padding: '0.65rem 1.5rem',
              borderRadius: '999px',
              border: '1px solid #D9C49A',
              background: '#FFFDF8',
              color: '#34483C',
              fontFamily: 'inherit',
              cursor: 'pointer',
            }}
          >
            بارگذاری مجدد
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
