import { ROCK_COLORS, type Rock } from '../rocks'

const MAX_SHOWN = 16 // keeps the panel from taking over the screen

type Props = {
  placeLabel: string
  rocks: Rock[]
}

// A small panel over the top-left of the 3D scene: one picture per rock at the truck's current stop
export default function SiteRocks({ placeLabel, rocks }: Props) {
  const shown = rocks.slice(0, MAX_SHOWN)
  const extra = rocks.length - shown.length

  return (
    <div
      style={{
        position: 'absolute',
        top: 12,
        left: 12,
        zIndex: 5,
        maxWidth: '60%',
        padding: '8px 10px',
        borderRadius: 8,
        background: 'rgba(255, 255, 255, 0.92)',
        border: '1px solid #c9c2b4',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)',
        color: '#2b2a28',
        pointerEvents: 'none', // so you can still drag the 3D scene underneath
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 700 }}>
        Rock Surfaces Scanned and Identified by Truck
      </div>
      <div style={{ fontSize: 12, color: '#5f5a52', marginBottom: 6 }}>
        At {placeLabel}: {rocks.length} {rocks.length === 1 ? 'rock' : 'rocks'}
      </div>

      {rocks.length === 0 ? (
        <div style={{ fontSize: 12, color: '#5f5a52' }}>No rocks here.</div>
      ) : (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {shown.map((r) => (
            <figure key={r.id} style={{ margin: 0, width: 52, textAlign: 'center' }}>
              <img
                src={r.img}
                alt={`${r.type} rock`}
                width={52}
                height={52}
                style={{
                  display: 'block',
                  width: 52,
                  height: 52,
                  objectFit: 'cover',
                  boxSizing: 'border-box',
                  borderRadius: 4,
                  border: `3px solid ${ROCK_COLORS[r.type]}`,
                }}
              />
              <figcaption style={{ fontSize: 10, textTransform: 'capitalize' }}>{r.type}</figcaption>
            </figure>
          ))}
          {extra > 0 && (
            <div style={{ alignSelf: 'center', fontSize: 12, color: '#5f5a52' }}>+{extra} more</div>
          )}
        </div>
      )}
    </div>
  )
}
