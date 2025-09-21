import React, { useCallback, useEffect, useRef, useState } from "react";

const STEPS = [
  { title: "Discovery", icon: "🔍", body: "Deep research and collaborative strategy to define goals, audience, and technical scope." },
  { title: "UX & Design", icon: "🎨", body: "Conversion-minded wireframes and polished UI that guide users and reduce friction." },
  { title: "Development", icon: "💻", body: "Robust, secure code with audit-ready structure and optimized assets for performance." },
  { title: "Testing & Launch", icon: "🧪", body: "Cross-device testing, performance tuning, and analytics-first launch plans." },
  { title: "Ongoing Support", icon: "🔧", body: "Active monitoring, iterative improvements, and fast incident response." },
];

const NUM = STEPS.length;
const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const LOCAL_KEY = "process:stroke:played:v1"; // change key to reset behavior

const clamp = (v: number, a = 0, b = NUM - 1) => Math.max(a, Math.min(b, v));

const Process: React.FC = () => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const trackRef = useRef<SVGPathElement | null>(null);
  const fillRef = useRef<SVGPathElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // cached geometry
  const totalLenRef = useRef<number>(0);
  const stepPositionsRef = useRef<number[]>([]);

  // animation state
  const rafRef = useRef<number | null>(null);
  const animStartRef = useRef<number | null>(null);
  const animDurationRef = useRef<number>(4200);

  const [active, setActive] = useState<number>(0);
  const [revealed, setRevealed] = useState<boolean[]>(() => new Array(NUM).fill(false).map((_, i) => i === 0));
  const [complete, setComplete] = useState(false);
  const reduced = prefersReducedMotion();

  // compute step positions (lengths along the path)
  const computeStepPositions = useCallback(() => {
    const path = trackRef.current;
    if (!path) {
      stepPositionsRef.current = STEPS.map((_, i) => i);
      totalLenRef.current = 0;
      return;
    }
    const total = path.getTotalLength();
    totalLenRef.current = total;
    const positions = STEPS.map((_, i) => (i / (NUM - 1)) * total);
    stepPositionsRef.current = positions;
  }, []);

  // reveal steps based on current drawn length
  const revealForLength = useCallback((len: number) => {
    const stepPositions = stepPositionsRef.current;
    for (let i = 0; i < stepPositions.length; i++) {
      if (len >= stepPositions[i] && !revealed[i]) {
        setRevealed((p) => {
          const next = [...p];
          next[i] = true;
          return next;
        });
        setActive(i);
      }
    }
  }, [revealed]);

  // animate stroke dashoffset from total -> 0
  const animateStroke = useCallback((fromOffset: number, toOffset: number, duration = 4200, onDone?: () => void) => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    animStartRef.current = null;
    animDurationRef.current = duration;

    function frame(now: number) {
      if (!animStartRef.current) animStartRef.current = now;
      const t = Math.min(1, (now - animStartRef.current) / animDurationRef.current);
      const eased = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; // ease in-out
      const curr = Math.round(fromOffset + (toOffset - fromOffset) * eased);

      if (fillRef.current) fillRef.current.style.strokeDashoffset = `${curr}`;

      // reveal based on how much of the path is drawn: len = total - curr
      const total = totalLenRef.current || 0;
      const drawnLen = Math.max(0, Math.round(total - curr));
      revealForLength(drawnLen);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        if (fillRef.current) fillRef.current.style.strokeDashoffset = `${toOffset}`;
        rafRef.current = null;
        if (onDone) onDone();
      }
    }

    rafRef.current = requestAnimationFrame(frame);
  }, [revealForLength]);

  // main effect: run once on first visit (localStorage guard)
  useEffect(() => {
    const played = typeof window !== "undefined" && !!localStorage.getItem(LOCAL_KEY);

    const path = trackRef.current;
    const fill = fillRef.current;
    if (!path || !fill) return;

    computeStepPositions();
    const total = totalLenRef.current;

    // set initial dash values
    fill.style.strokeDasharray = `${Math.round(total)}`;

    if (reduced) {
      // reduced motion: simple sequential reveal without stroke animation
      stepPositionsRef.current.forEach((pos, i) => {
        setTimeout(() => {
          setRevealed((p) => { const n = [...p]; n[i] = true; return n; });
          setActive(i);
        }, i * 280);
      });
      setTimeout(() => {
        setComplete(true);
      }, stepPositionsRef.current.length * 320 + 120);
      // mark as played (so subsequent visits show full state)
      try { localStorage.setItem(LOCAL_KEY, "1"); } catch {}
      return;
    }

    if (played) {
      // already seen: show everything and no stroke animation
      fill.style.strokeDashoffset = `0`;
      setRevealed(new Array(NUM).fill(true));
      setActive(NUM - 1);
      setComplete(true);
      return;
    }

    // First-time visitor: animate stroke once and reveal steps along the way
    fill.style.strokeDashoffset = `${Math.round(total)}`; // fully hidden
    animateStroke(Math.round(total), 0, 4200, () => {
      setActive(NUM - 1);
      setComplete(true);
      try { localStorage.setItem(LOCAL_KEY, "1"); } catch {}
    });

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [computeStepPositions, animateStroke, reduced]);

  // recompute on resize
  useEffect(() => {
    const onResize = () => {
      computeStepPositions();
      // ensure that if stroke was already drawn we keep dashoffset 0
      const played = typeof window !== "undefined" && !!localStorage.getItem(LOCAL_KEY);
      if (played && fillRef.current) {
        // If the stroke was already played, keep the visible state after resize
        fillRef.current.style.strokeDashoffset = "0";
        setRevealed(new Array(NUM).fill(true));
        setActive(NUM - 1);
        setComplete(true);
      }
    };
    window.addEventListener("resize", onResize);
    setTimeout(onResize, 60);
    return () => window.removeEventListener("resize", onResize);
  }, [computeStepPositions]);

  // screenreader text
  const sr = `Step ${active + 1} of ${NUM}: ${STEPS[active].title}`;

  return (
    <section ref={containerRef} id="process" className="min-h-screen py-20 bg-gradient-to-b from-gray-50 to-white/60" style={{ "--px": 0, "--py": 0 } as React.CSSProperties}>
     <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-semibold mb-2 text-slate-900">Our Modern Process</h2>
          <p className="text-slate-600 max-w-2xl mx-auto">Crafted motion and clear progress; simple, accessible, and focused.</p>
        </div>

        <div className="relative bg-white/60 rounded-3xl p-5 md:p-6 shadow-xl border border-white/30 overflow-hidden">

          {/* decorative, non-animated SVG layers left for subtle background */}
          <svg className="pointer-events-none absolute inset-0 w-full h-full" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden>
            <defs>
              <linearGradient id="bgG" x1="0" x2="1"><stop offset="0" stopColor="#06b6d4" stopOpacity="0.06" /><stop offset="1" stopColor="#7c3aed" stopOpacity="0.06" /></linearGradient>
            </defs>
            <g>
              <ellipse cx="120" cy="40" rx="260" ry="40" fill="url(#bgG)" />
              <ellipse cx="880" cy="120" rx="240" ry="52" fill="url(#bgG)" />
            </g>
          </svg>

          {/* main path area */}
          <div className="relative z-10">
            <svg ref={svgRef} viewBox="0 0 1000 160" className="w-full h-40 md:h-48" xmlns="http://www.w3.org/2000/svg" role="img">
              <defs>
                <linearGradient id="g1" x1="0" x2="1">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="100%" stopColor="#7c3aed" />
                </linearGradient>
                <filter id="softGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#7c3aed" floodOpacity="0.06" />
                </filter>
              </defs>

              <path ref={trackRef} d="M30,120 C150,120 230,20 380,70 C520,120 640,10 820,50 C920,74 970,40 980,40" fill="none" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.08 }} />

              <path ref={fillRef} d="M30,120 C150,120 230,20 380,70 C520,120 640,10 820,50 C920,74 970,40 980,40" fill="none" stroke="url(#g1)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" filter="url(#softGlow)" style={{ transition: reduced ? "none" : "stroke-dashoffset 220ms linear" }} />

              {/* render dots + labels (read-only; not interactive) */}
              {trackRef.current && STEPS.map((s, i) => {
                const pLen = trackRef.current!.getTotalLength();
                const pos = (i / (NUM - 1)) * pLen;
                const pt = trackRef.current!.getPointAtLength(pos);
                const isActive = i === active;
                const isShown = revealed[i] || complete;
                const opacity = isShown ? 1 : 0.28;
                return (
                  <g key={i} transform={`translate(${pt.x}, ${pt.y})`} aria-hidden>
                    <circle r={isActive ? 13 : 8} fill={isActive ? "#0f172a" : isShown ? "#fff" : "#f8fafc"} stroke={isActive ? "url(#g1)" : "#e6edf8"} strokeWidth={isActive ? 2.5 : 1.2} style={{ transition: "all 260ms cubic-bezier(.2,1,.22,1)", opacity }} />
                    <text x={0} y={4} fontSize={isActive ? 11 : 8} textAnchor="middle" fill={isActive ? "#fff" : "#374151"} fontWeight={700} style={{ opacity }}>{i + 1}</text>

                    {/* inline pill */}
                    <g transform={`translate(${18}, ${-20})`} aria-hidden>
                      <rect x={-6} y={-12} rx={10} ry={10} width={196} height={28} fill={isActive ? "#0f172a" : "rgba(255,255,255,0.95)"} stroke={isActive ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"} style={{ transition: "all 260ms cubic-bezier(.2,1,.22,1)", opacity }} />
                      <text x={12} y={6} fontSize={12} fontWeight={700} fill={isActive ? "#fff" : "#0f172a"}>{s.icon} {s.title}</text>
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* cards grid (non-interactive; revealed along with stroke) */}
          <div className="mt-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {STEPS.map((s, i) => {
                const shown = revealed[i] || complete;
                const delay = `${i * 90}ms`;
                return (
                  <article
                    key={i}
                    tabIndex={0}
                    className={`process-card rounded-2xl border p-4 transform transition-all duration-500 ease-out ${shown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"} ${i === active ? "bg-gradient-to-br from-slate-900/95 to-slate-800/95 text-white border-transparent" : "bg-white/80 text-slate-900 border-white/30"}`}
                    style={{ transitionDelay: shown ? delay : "0ms", backdropFilter: "blur(6px)", willChange: "transform, box-shadow, opacity" }}
                    aria-hidden={!shown}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`flex-none w-12 h-12 rounded-md flex items-center justify-center text-xl ${i === active ? "bg-white text-slate-900" : "bg-slate-100 text-slate-700"}`}>
                        <span aria-hidden>{s.icon}</span>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold">{s.title}</h4>
                        <p className="text-sm mt-2 leading-tight">{s.body}</p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="sr-only" aria-live="polite" aria-atomic>{sr}</div>

        </div>

        <p className="mt-4 text-center text-sm text-slate-500">This stroke animates once on first visit; afterwards the section is shown statically. Motion respects the user's reduced-motion preference.</p>
      </div>

      <style>{`
        /* subtle utilities and improved focus rings */
        #process :focus { outline: none; }
        #process article:focus { box-shadow: 0 10px 30px rgba(2,6,23,0.08); transform: translateY(-4px) scale(1.01); }

        /* card base */
        .process-card {
          transform-style: preserve-3d;
          backface-visibility: hidden;
          will-change: transform, box-shadow, opacity;
          transition: transform 420ms cubic-bezier(.2,.9,.2,1), box-shadow 420ms cubic-bezier(.2,.9,.2,1), opacity 320ms ease;
          box-shadow: 0 10px 30px rgba(2,6,23,0.06);
          border: 1px solid rgba(255,255,255,0.04);
          min-height: 94px;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        @media (prefers-reduced-motion: reduce) {
          article { transition: none !important; }
        }
      `}</style>
    </section>
  );
};

export default Process;
