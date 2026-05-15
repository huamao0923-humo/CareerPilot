import { ImageResponse } from 'next/og';

export const alt = 'Career Scope 職涯系統 — 探索職涯方向・成就更好的你';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OGImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(160deg, #03286B 0%, #0034AF 55%, #0A4CD0 100%)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '80px 96px',
          color: '#FFFFFF',
          fontFamily: 'sans-serif',
          position: 'relative',
        }}
      >
        {/* 軌道裝飾 */}
        <div
          style={{
            position: 'absolute',
            right: -120,
            top: -80,
            width: 720,
            height: 720,
            borderRadius: '50%',
            border: '1px solid rgba(103, 214, 255, 0.25)',
            display: 'flex',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: -40,
            top: 40,
            width: 560,
            height: 560,
            borderRadius: '50%',
            border: '1px solid rgba(103, 214, 255, 0.18)',
            display: 'flex',
          }}
        />

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 48 }}>
          <svg width="96" height="96" viewBox="0 0 64 64" fill="none">
            <path
              d="M32 4 L56 12 V30 C56 44 46 54 32 60 C18 54 8 44 8 30 V12 Z"
              fill="rgba(255,255,255,0.12)"
              stroke="rgba(255,255,255,0.55)"
              strokeWidth="1"
            />
            <path
              d="M32 14 L34.4 30 L48 32 L34.4 34 L32 50 L29.6 34 L16 32 L29.6 30 Z"
              fill="#FFFFFF"
            />
          </svg>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ fontSize: 56, fontWeight: 800, letterSpacing: -1 }}>Career Scope</div>
            <div style={{ fontSize: 24, opacity: 0.8, letterSpacing: 8, marginTop: 4 }}>職涯系統</div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', fontSize: 64, fontWeight: 800, lineHeight: 1.15, maxWidth: 920 }}>
          <div style={{ display: 'flex' }}>探索職涯方向</div>
          <div style={{ display: 'flex' }}>成就更好的你</div>
        </div>
        <div style={{ fontSize: 28, opacity: 0.78, marginTop: 28, maxWidth: 880 }}>
          Discover Your Direction, Achieve Greater You.
        </div>
      </div>
    ),
    { ...size }
  );
}
