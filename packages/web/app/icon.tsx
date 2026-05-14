import { ImageResponse } from 'next/og';

export const size = { width: 64, height: 64 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(135deg, #03286B 0%, #0034AF 55%, #0A4CD0 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 12,
        }}
      >
        <svg width="44" height="44" viewBox="0 0 64 64" fill="none">
          <path
            d="M32 14 L34.4 30 L48 32 L34.4 34 L32 50 L29.6 34 L16 32 L29.6 30 Z"
            fill="#FFFFFF"
          />
          <circle cx="32" cy="32" r="1.8" fill="#67D6FF" />
        </svg>
      </div>
    ),
    { ...size }
  );
}
