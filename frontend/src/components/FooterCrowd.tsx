import { useEffect, useRef } from 'react';

// Original artwork and walk cycles inspired by Skiper 39, https://skiper-ui.com/v1/skiper39
const hair = [
  'M-10 -66 Q-16 -86 3 -81 Q15 -82 10 -73 L1 -75 L-5 -67Z',
  'M-18 -48 Q-13 -86 -1 -82 Q11 -83 11 -74 L3 -75 Q-5 -64 -2 -48Z',
  'M-10 -65 C-19 -66 -16 -77 -11 -77 Q-9 -87 -2 -82 Q6 -87 9 -80 Q19 -77 10 -72 L-5 -72 L-6 -65Z',
  'M-10 -68 Q-13 -84 1 -82 Q12 -82 11 -72 L16 -71 L-11 -71Z',
  'M-9 -64 Q-18 -77 -6 -81 C-22 -93 -1 -95 -4 -82 Q10 -83 11 -75 Q1 -76 -9 -64Z',
];
const coat = 'M-14 -30 Q-14 -60 -3 -60 Q11 -62 14 -30 Q0 -27 -14 -30Z';
const face = 'M-5 -56 L-5 -62 C-18 -76 6 -87 9 -71 L12 -66 L9 -66 Q9 -60 3 -61 L4 -56Z';

export default function FooterCrowd({ reduced }: { reduced: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const style = getComputedStyle(canvas);
    const ink = style.getPropertyValue('--ink').trim();
    const paper = style.getPropertyValue('--paper').trim();
    const gold = '#c18a32';
    const mascot = new Image();
    if (!reduced) mascot.src = '/mascots/ritesh-directions.webp';
    const paths = new Map<string, Path2D>();
    function shape(c: CanvasRenderingContext2D, d: string, color: string) {
      const path = paths.get(d) ?? new Path2D(d);
      paths.set(d, path);
      c.fillStyle = color;
      c.fill(path);
      c.stroke(path);
    }

    function walker(c: CanvasRenderingContext2D, id: number, phase: number) {
      const swing = Math.sin(phase);
      const shirt = [paper, ink, gold, paper, ink, paper][id % 6] ?? paper;
      c.lineJoin = c.lineCap = 'round';
      c.strokeStyle = ink;
      c.lineWidth = 1.8;
      for (const side of [-1, 1]) {
        const x = side * swing * 13;
        const lift = Math.max(0, side * Math.cos(phase)) * 6;
        c.beginPath();
        c.moveTo(side * 4, -32);
        c.lineTo(x * .5 + lift, -17);
        c.lineTo(x, -5 - lift);
        c.lineWidth = 8;
        c.stroke();
        c.save();
        c.translate(x, -lift);
        c.lineWidth = 1.8;
        shape(c, 'M-4 -6 L3 -6 Q12 -5 10 -1 H-4Z', paper);
        c.restore();
      }
      c.lineWidth = 1.8;
      c.translate(0, -2 * Math.cos(phase) ** 2);
      shape(c, coat, shirt);
      shape(c, face, paper);
      shape(c, hair[id % hair.length] ?? "", id % 5 === 3 ? gold : ink);
      c.fillStyle = ink;
      c.fillRect(5, -70, 1.8, 2.6);
      if (id % 3 === 0) {
        c.beginPath();
        c.arc(6, -69, 4, 0, Math.PI * 2);
        c.moveTo(2, -69);
        c.lineTo(-5, -70);
        c.stroke();
      }
      if (id % 4 === 1) shape(c, 'M-11 -54 Q-24 -56 -21 -34 L-12 -33Z', gold);
      c.translate(-3, -53);
      c.rotate(.52 * swing);
      shape(c, 'M-3 17 L3 17 Q5 27 0 27 Q-4 27 -3 17Z', paper);
      shape(c, 'M-4 19 Q-8 -6 0 -4 Q5 -5 4 19Z', shirt === ink ? paper : shirt);
    }

    let width = 0, height = 0, elapsed = 0, last = 0, frame = 0;
    let visible = false;
    function draw() {
      if (!width || !height) return;
      ctx!.clearRect(0, 0, width, height);
      const unit = height / 106;
      const count = Math.max(2, Math.round(width / (unit * 160)));
      const span = width + 80 * unit;
      for (const lane of [0, 1]) {
        const direction = lane ? 1 : -1;
        const speed = lane ? 39 : 27;
        const drift = elapsed * speed * unit;
        for (let i = 0; i < count; i++) {
          const id = i + lane * 7;
          const offset = (i + (lane ? .27 : .73) + .09 * Math.sin(id * 7)) * span / count;
          const x = (offset + direction * (drift % span) + span) % span - 40 * unit;
          const scale = unit * ((lane ? 1 : .8) + .07 * Math.sin(id * 5));
          ctx!.save();
          ctx!.translate(x, height);
          ctx!.scale(direction * scale, scale);
          walker(ctx!, id, drift / (13 * scale) + id * 2.3);
          ctx!.restore();
        }
      }
      const t = elapsed % 19;
      if (t < 5 && mascot.naturalWidth) {
        const rise = Math.min(1, t, 5 - t);
        const size = height * .88;
        const tile = mascot.naturalWidth / 3;
        ctx!.drawImage(mascot, (t < 2.5 ? 0 : 2) * tile, tile, tile, tile,
          width * .62 - size / 2, height - size * .75 * rise, size, size);
      }
    }
    function tick(now: number) {
      if (now - last >= 1000 / 30) {
        if (last) elapsed += Math.min(now - last, 100) / 1000;
        last = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !document.hidden) {
        draw();
        if (!reduced) frame = requestAnimationFrame(tick);
      }
    }
    const resize = new ResizeObserver(([entry]) => {
      if (!entry) return;
      ({ width, height } = entry.contentRect);
      const ratio = Math.min(window.devicePixelRatio, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      sync();
    });
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry) return;
      visible = entry.isIntersecting;
      sync();
    });
    resize.observe(canvas);
    observer.observe(canvas);
    document.addEventListener('visibilitychange', sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resize.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, [reduced]);

  return <canvas ref={ref} aria-hidden="true" style={{
    display: 'block', width: '100%', height: 'clamp(90px, 10vw, 148px)',
    marginTop: 24, pointerEvents: 'none',
  }} />;
}
