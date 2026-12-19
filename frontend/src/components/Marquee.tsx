const ITEMS = ['Java', 'Spring Boot', 'React', 'PostgreSQL', 'REST APIs', 'TypeScript', 'Redis', 'WebSocket'];

export default function Marquee() {
  const row = [...ITEMS, ...ITEMS];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {[0, 1].map((half) => (
          <span key={half} style={{ display: 'contents' }}>
            {row.map((item, i) => (
              <span key={`${half}-${i}`}>
                {item} <span className="dot-sep">·</span>
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
