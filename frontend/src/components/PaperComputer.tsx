interface ComputerProps {
  onPlay: () => void;
  reduce: boolean;
}

export default function PaperComputer({ onPlay, reduce }: ComputerProps) {
  return (
    <button type="button" className="computer" data-motion={!reduce}
      aria-label="Play Paper Arcade" title="Play Paper Arcade" onClick={onPlay}>
      <svg viewBox="0 0 540 485" aria-hidden="true" fill="none" stroke="currentColor"
        strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
        <defs>
          <pattern id="printDots" width="7" height="7" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.35" fill="currentColor" stroke="none" />
          </pattern>
          <pattern id="scanLines" width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M0 1H5" stroke="#ffeec8" strokeWidth="1" />
          </pattern>
          <path id="spark" d="M0 -23Q2 -2 17 0Q2 2 0 23Q-2 2 -17 0Q-2 -2 0 -23Z"/>
        </defs>
        <circle cx="284" cy="232" r="200" stroke="none" fill="var(--red)" />
        <circle cx="299" cy="240" r="200" stroke="none" fill="url(#printDots)" opacity=".42" />
        <use href="#spark" x="70" y="140" fill="#ffc531" />
        <use href="#spark" x="463" y="86" fill="#ffc531" />
        <use href="#spark" transform="translate(498 120) scale(.54)" fill="currentColor" />
        <path d="M47 302l-22 -5m26 -14 -16 -13m17 51 -18 9" />
        <ellipse cx="276" cy="426" rx="224" ry="24" fill="url(#printDots)" stroke="none" />
        <path d="M382 321C515 335 532 297 504 286S461 331 503 359Q551 395 464 410" />
        <g transform="rotate(-5 260 230)">
          {/* Folded case and vented side panel */}
          <path fill="#c6af85" d="M339 74L416 110Q432 117 432 138V323L374 370H340Z"/>
          <path d="M380 123L430 145V315L380 353Z" fill="url(#printDots)" stroke="none"/>
          <rect x="103" y="74" width="276" height="299" rx="26" fill="#fff5d9" />
          <path d="M113 345Q115 363 136 363H355Q367 363 370 345" stroke="#dbc8a5" strokeWidth="9"/>
          {Array.from({length: 6}, (_, i) => <path key={i} d={`M391 ${161+i*12}l27 6`} />)}
          <rect x="122" y="95" width="237" height="190" rx="24" fill="#cfba96" />
          <rect x="133" y="106" width="216" height="169" rx="21" fill="#20251e" />
          <rect x="135" y="108" width="212" height="165" rx="20" fill="url(#scanLines)" opacity=".13" stroke="none"/>
          <path d="M149 142q0 -19 20 -20h33" stroke="#fff5d9" opacity=".45" />
          <g stroke="#ffe79d" className="face">
            <g className="eyes" strokeWidth="13"><path d="M207 165v22m68 -22v22" /></g>
            <path d="M206 211q35 39 70 0" strokeWidth="8"/>
            <path d="M177 201h13m102 0h13" stroke="#f9754e" strokeWidth="6"/>
          </g>
          <g className="play-message" fill="#ffe79d" stroke="none">
            <path d="M229 141l34 21 -34 21Z"/>
            <text x="241" y="222" textAnchor="middle" fontFamily="monospace" fontWeight="bold" fontSize="24">PLAY ARCADE</text>
          </g>
          <circle cx="146" cy="326" r="11" fill="var(--red)"/>
          <text x="169" y="333" stroke="none" fill="currentColor" fontSize="18" fontFamily="monospace" fontWeight="bold">RKC</text>
          <path d="M253 324h89" strokeWidth="10"/>
          <path d="M331 339h11" strokeWidth="3"/>
        </g>
        {/* Keyboard and wired mouse */}
        <path fill="#baa785" d="M41 421l301 -17 32 18v15L49 455l-8 -7Z"/>
        <path fill="#fff5d9" d="M41 428l53 -45 228 -12 52 51 -333 19Z"/>
        <g transform="rotate(-3 205 405)" strokeWidth="2.5">
          {[0,1,2].map(row => (
            <g key={row} transform={`translate(${96-row*11} ${384+row*14}) scale(${1+row*.05} 1)`}>
              {Array.from({length: 11}, (_, col) => (
                <rect key={col} x={col*21} y="0" width="16" height="9" rx="2"
                  fill={col===10 && row===1 ? 'var(--red)' : '#eadab9'}/>
              ))}
            </g>
          ))}
          <rect x="139" y="425" width="121" height="7" rx="2" fill="#eadab9"/>
        </g>
        <path d="M405 420q7 -37 42 -32 28 3 35 28 2 22 -40 22 -40 0 -37 -18Z" fill="#fff5d9"/>
        <path d="M410 406q34 11 66 -2m-34 -15v20" strokeWidth="3"/>
      </svg>
    </button>
  );
}
