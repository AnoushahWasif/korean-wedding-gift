/** Jogakbo: wrapping cloth pieced from hanbok scraps. x, y, width, height, colour. */
const PATCHES = [
  [0, 0, 210, 170, 'rose'], [210, 0, 150, 90, 'indigo'], [360, 0, 240, 200, 'blush'],
  [210, 90, 150, 220, 'yellow'], [0, 170, 110, 260, 'red'], [110, 170, 100, 140, 'blush'],
  [360, 200, 110, 190, 'sky'], [470, 200, 130, 110, 'rose'], [110, 310, 250, 120, 'rose'],
  [470, 310, 130, 230, 'indigo'], [360, 390, 110, 260, 'red'], [0, 430, 190, 200, 'sky'],
  [190, 430, 170, 150, 'blush'], [470, 540, 130, 260, 'blush'], [190, 580, 170, 220, 'rose'],
  [0, 630, 190, 170, 'yellow'], [360, 650, 110, 150, 'rose'],
] as const;

const MAX_DRAWN = 7;

interface Props {
  /** Won to show coming out of the envelope. */
  amount?: number;
}

/** Decoration only: the amount is always written out in the page as well. */
export function Scene({ amount = 0 }: Props) {
  const fifties = Math.floor(amount / 50_000);
  const tens = Math.round((amount % 50_000) / 10_000);
  const notes = [...Array<number>(fifties).fill(50_000), ...Array<number>(tens).fill(10_000)].slice(0, MAX_DRAWN);
  return (
    <div className={notes.length > 0 ? 'scene open' : 'scene'} aria-hidden="true">
      <svg className="cloth" viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice">
        {PATCHES.map(([x, y, width, height, colour]) => (
          <g key={`${x}-${y}`}>
            <rect x={x} y={y} width={width} height={height} className={`fill-${colour}`} />
            <rect x={x + 5} y={y + 5} width={width - 10} height={height - 10} className="stitch" />
          </g>
        ))}
      </svg>
      <svg className="envelope" viewBox="0 0 300 560">
        <g transform="rotate(-5 150 330)">
          {notes.map((value, index) => {
            const spread = index - (notes.length - 1) / 2;
            return (
              <g key={index} transform={`rotate(${spread * 6} 150 420) translate(${spread * 7} ${Math.abs(spread) * 5})`}>
                <g className="note" style={{ animationDelay: `${index * 60}ms` }}>
                  <rect x="88" y="60" width="124" height="250" rx="3" className={value === 50_000 ? 'fifty' : 'ten'} />
                  <rect x="96" y="68" width="108" height="234" rx="2" className="note-edge" />
                  <text x="150" y="112" className="note-text">{value === 50_000 ? '5만' : '1만'}</text>
                </g>
              </g>
            );
          })}
          <path d="M62 176 H254 V546 H62 Z" className="shadow" />
          <path d="M50 162 H242 V530 H50 Z" className="paper" />
          <path d="M218 162 H242 V530 H218 Z" className="paper-shade" />
          <path d="M50 162 H242 L236 172 H56 Z" className="paper-shade" />
          {['축', '결', '혼'].map((letter, index) => (
            <text key={letter} x="136" y={262 + index * 78 + (index > 0 ? 18 : 0)} className="ink">{letter}</text>
          ))}
        </g>
      </svg>
    </div>
  );
}
