'use client';

/** 根版面本身出錯時使用，樣式表可能尚未載入，所以用行內樣式。 */
export default function GlobalError() {
  return (
    <html lang="zh-Hant-TW">
      <body style={{ margin: 0, background: '#f3f7ff', fontFamily: 'ui-sans-serif, system-ui, sans-serif', color: '#062358' }}>
        <main style={{ maxWidth: '28rem', margin: '20vh auto 0', padding: '1rem', textAlign: 'center' }}>
          <h1 style={{ fontSize: '1.5rem' }}>網站暫時發生錯誤</h1>
          <p style={{ color: '#555b69', lineHeight: 1.7 }}>請稍後再重新載入。</p>
          <button
            onClick={() => window.location.reload()}
            style={{
              padding: '0.75rem 1.5rem',
              border: 0,
              borderRadius: 10,
              background: '#0034af',
              color: '#fff',
              font: 'inherit',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            重新載入
          </button>
        </main>
      </body>
    </html>
  );
}
