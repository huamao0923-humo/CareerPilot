'use client';

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="zh-TW">
      <body
        style={{
          backgroundColor: '#FAFAF9',
          color: '#0B0B12',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem',
          fontFamily: 'ui-sans-serif, system-ui, sans-serif',
        }}
      >
        <main style={{ maxWidth: '28rem', textAlign: 'center' }}>
          <div
            style={{
              fontSize: '4rem',
              fontWeight: 800,
              letterSpacing: '-0.025em',
              backgroundImage: 'linear-gradient(135deg, #5B4BFF, #FF6B6B, #F59E0B)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
              marginBottom: '1rem',
            }}
          >
            500
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
            系統發生錯誤
          </h1>
          <p style={{ fontSize: '0.875rem', color: '#6B6B7A', marginBottom: '2rem' }}>
            請稍後再試，或聯絡網站管理員。
          </p>
          <button
            onClick={reset}
            style={{
              padding: '0.75rem 1.5rem',
              backgroundImage: 'linear-gradient(135deg, #5B4BFF, #FF6B6B)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontWeight: 700,
              fontSize: '0.875rem',
              cursor: 'pointer',
              boxShadow: '0 10px 30px -10px rgba(91, 75, 255, 0.45)',
            }}
          >
            重新整理
          </button>
        </main>
      </body>
    </html>
  );
}
