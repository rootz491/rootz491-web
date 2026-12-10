import { ImageResponse } from 'next/og';

export const OG_SIZE = { width: 1200, height: 630 } as const;
export const OG_CONTENT_TYPE = 'image/png';

const BG = '#0D0D0D';
const CREAM = '#FFFDF8';
const MUTED = '#A8A29E';
const BORDER = '#2E2E2E';

export interface OgOptions {
  title: string;
  subtitle?: string;
  chips?: string[];
  wordmark?: string;
}

function clamp(text: string, max: number): string {
  const t = text.replace(/\s+/g, ' ').trim();
  return t.length <= max ? t : `${t.slice(0, max - 1).trimEnd()}…`;
}

/** Shared renderer for per-route Open Graph / Twitter images (1200x630). */
export function renderOgImage({
  title,
  subtitle,
  chips = [],
  wordmark = 'ROOTZ491',
}: OgOptions): ImageResponse {
  const safeTitle = clamp(title, 60);
  const titleSize = safeTitle.length > 34 ? 72 : safeTitle.length > 20 ? 88 : 104;
  const lines = Array.from({ length: 7 }, (_, i) => (i + 1) * 150);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: BG,
          color: CREAM,
          padding: 72,
          position: 'relative',
        }}
      >
        {lines.map(x => (
          <div
            key={`v${x}`}
            style={{ position: 'absolute', top: 0, bottom: 0, left: x, width: 1, background: '#161616' }}
          />
        ))}
        <div
          style={{
            position: 'absolute',
            top: 24,
            left: 24,
            right: 24,
            bottom: 24,
            border: `1px solid ${BORDER}`,
            display: 'flex',
          }}
        />
        <div
          style={{
            display: 'flex',
            fontSize: 28,
            letterSpacing: 8,
            fontWeight: 700,
            color: CREAM,
          }}
        >
          {wordmark}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              fontSize: titleSize,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: -2,
              color: CREAM,
            }}
          >
            {safeTitle}
          </div>
          {subtitle ? (
            <div
              style={{
                display: 'flex',
                marginTop: 28,
                fontSize: 34,
                lineHeight: 1.35,
                color: MUTED,
                maxWidth: 980,
              }}
            >
              {clamp(subtitle, 140)}
            </div>
          ) : null}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, minHeight: 44 }}>
          {chips.slice(0, 6).map(chip => (
            <div
              key={chip}
              style={{
                display: 'flex',
                padding: '8px 20px',
                fontSize: 24,
                color: CREAM,
                border: `1px solid ${BORDER}`,
                borderRadius: 999,
                background: '#141414',
              }}
            >
              {chip}
            </div>
          ))}
        </div>
      </div>
    ),
    { ...OG_SIZE },
  );
}
