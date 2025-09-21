// src/pages/Process.tsx
import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin?.(ScrollTrigger);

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
const clamp = (v: number, a = 0, b = NUM - 1) => Math.max(a, Math.min(b, v));

const Process: React.FC = () => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const trackRef = useRef<SVGPathElement | null>(null);
  const fillRef = useRef<SVGPathElement | null>(null);
  const markerRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Accept HTMLElement because <article> returns HTMLElement in JSX
  const cardRefs = useRef<Array<HTMLElement | null>>([]);

  const rafRef = useRef<number | null>(null);
  const [active, setActive] = useState<number>(0);
  const [revealed, setRevealed] = useState<boolean[]>(
    () => new Array(NUM).fill(false).map((_, i) => i === 0)
  );
  const [complete, setComplete] = useState(false);
  const reduced = prefersReducedMotion();

  // Keep current marker "length" for animated transitions
  const markerLenRef = useRef<number>(0);

  // tilt refs for cheap bookkeeping of per-card gsap tween (so we can overwrite/kill)
  const tiltTweenRefs = useRef<Record<number, GSAPTween | null>>({});

  const computeStepPositions = useCallback((): number[] => {
    const path = trackRef.current;
    if (!path) return STEPS.map((_, i) => i);
    const total = path.getTotalLength();
    return STEPS.map((_, i) => (i / (NUM - 1)) * total);
  }, []);

  // Highly-performant immediate marker placement using GPU transforms only.
  const setMarkerAtLengthImmediate = useCallback((dLen: number) => {
    const path = trackRef.current;
    const marker = markerRef.current;
    const svg = svgRef.current;
    const fill = fillRef.current;
    if (!path || !marker || !svg || !fill) return;

    markerLenRef.current = dLen;

    // compute point at length in SVG coords then map to viewport pixels
    const pt = path.getPointAtLength(dLen);
    const rect = svg.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    const scaleX = rect.width / vb.width;
    const scaleY = rect.height / vb.height;
    const px = rect.left + pt.x * scaleX;
    const py = rect.top + pt.y * scaleY;

    // small lookahead to compute rotation of marker without layout changes
    const total = path.getTotalLength();
    const eps = Math.min(10, total * 0.02);
    const ahead = Math.min(dLen + eps, total);
    const ptA = path.getPointAtLength(ahead);
    const dx = (ptA.x - pt.x) * scaleX;
    const dy = (ptA.y - pt.y) * scaleY;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;

    // use a single transform write (GPU)
    // note: transform orders are chosen so translate3d places the center, then rotate
    marker.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -50%) rotate(${angle}deg)`;

    // update stroke fill dashoffset (cheap write to SVG attribute)
    const offset = Math.max(0, Math.round(total - dLen));
    fill.style.strokeDashoffset = `${offset}`;
  }, []);

  // animate marker by animating a numeric proxy of path length (updates with setMarkerAtLengthImmediate)
  const animateMarkerToLength = useCallback((targetLen: number, opts?: { duration?: number }) => {
    if (!trackRef.current) {
      markerLenRef.current = targetLen;
      return;
    }
    const duration = opts?.duration ?? 0.42;
    const proxy = { len: markerLenRef.current };
    // kill existing marker-length tweens to avoid conflicting tweens
    gsap.killTweensOf(proxy);
    return gsap.to(proxy, {
      len: targetLen,
      duration,
      ease: "power3.out",
      onUpdate: () => setMarkerAtLengthImmediate(proxy.len),
    });
  }, [setMarkerAtLengthImmediate]);

  // particles using GSAP — smoother than many DOM writes; auto-kill and cleanup
  const particleBurst = useCallback((x: number, y: number, color = "#7c3aed") => {
    if (reduced) return;
    const count = 8;
    const layer = document.createElement("div");
    layer.style.position = "fixed";
    layer.style.left = "0";
    layer.style.top = "0";
    layer.style.width = "0";
    layer.style.height = "0";
    layer.style.pointerEvents = "none";
    layer.style.zIndex = "9999";
    document.body.appendChild(layer);

    const tweens: GSAPTween[] = [];

    for (let i = 0; i < count; i++) {
      const el = document.createElement("div");
      const size = 6 + Math.round(Math.random() * 8);
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.background = Math.random() > 0.5 ? color : "#06b6d4";
      el.style.borderRadius = "50%";
      el.style.position = "fixed";
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.opacity = "1";
      el.style.transform = "translate3d(-50%,-50%,0) scale(1)";
      el.style.willChange = "transform, opacity";
      document.body.appendChild(el);

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = 28 + Math.random() * 44;
      const dur = 0.7 + Math.random() * 0.45;

      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist;

      const t = gsap.to(el, {
        x: `+=${tx}`,
        y: `+=${ty}`,
        opacity: 0,
        scale: 0.78,
        duration: dur,
        ease: "circ.out",
        onComplete: () => {
          try { document.body.removeChild(el); } catch {}
        }
      });
      tweens.push(t);
    }

    // remove layer container (not strictly necessary — particles appended directly)
    setTimeout(() => {
      try { if (layer.parentNode) layer.parentNode.removeChild(layer); } catch {}
    }, 1400);
  }, [reduced]);

  // jump -> animate marker along path smoothly, reveal card, and particle burst
  const jumpToStep = useCallback((index: number) => {
    const path = trackRef.current;
    if (!path) {
      setActive(index);
      setRevealed((p) => { const next = [...p]; next[index] = true; return next; });
      return;
    }
    const total = path.getTotalLength();
    const len = Math.round((index / (NUM - 1)) * total);

    animateMarkerToLength(len, { duration: 0.42 });
    setActive(index);
    setRevealed((p) => { const next = [...p]; next[index] = true; return next; });

    const m = markerRef.current;
    if (m) {
      const rect = m.getBoundingClientRect();
      particleBurst(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }
    setComplete(false);
  }, [animateMarkerToLength, particleBurst]);

  // keyboard nav
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") jumpToStep(clamp(active + 1));
      else if (e.key === "ArrowLeft") jumpToStep(clamp(active - 1));
      else if (e.key === "Home") jumpToStep(0);
      else if (e.key === "End") jumpToStep(NUM - 1);
      else if (/^[0-9]$/.test(e.key)) {
        const n = Number(e.key);
        if (n >= 1 && n <= NUM) jumpToStep(n - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, jumpToStep]);

  // main path auto-play animation — uses immediate transform writes for maximum smoothness
  useEffect(() => {
    const path = trackRef.current;
    const fill = fillRef.current;
    if (!path) return;

    const stepPositions = computeStepPositions();

    if (reduced) {
      stepPositions.forEach((pos, i) => {
        setTimeout(() => {
          setActive(i);
          setRevealed((p) => { const n = [...p]; n[i] = true; return n; });
          setMarkerAtLengthImmediate(pos);
        }, i * 280);
      });
      setTimeout(() => setComplete(true), stepPositions.length * 300 + 120);
      return;
    }

    const total = path.getTotalLength();
    if (fill) {
      fill.style.strokeDasharray = `${Math.round(total)}`;
      fill.style.strokeDashoffset = `${Math.round(total)}`;
    }

    const duration = 4.2 * 1000;
    const start = performance.now();
    let lastStep = -1;

    function frame(now: number) {
      const t = Math.min(1, (now - start) / duration);
      // smooth ease in-out custom (cheap)
      const eased = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
      const len = total * eased;
      // update marker with immediate GPU transform
      setMarkerAtLengthImmediate(len);

      for (let i = 0; i < stepPositions.length; i++) {
        if (len >= stepPositions[i] && lastStep < i) {
          lastStep = i;
          setActive(i);
          setRevealed((p) => { const n = [...p]; n[i] = true; return n; });

          const m = markerRef.current;
          if (m) {
            const r = m.getBoundingClientRect();
            particleBurst(r.left + r.width / 2, r.top + r.height / 2);
          }

          markerRef.current?.classList.add("marker-pop");
          setTimeout(() => markerRef.current?.classList.remove("marker-pop"), 320);
        }
      }

      if (fill) fill.style.strokeDashoffset = `${Math.max(0, Math.round(total * (1 - eased)))}`;

      if (t < 1) rafRef.current = requestAnimationFrame(frame);
      else {
        setMarkerAtLengthImmediate(total);
        setActive(NUM - 1);
        setComplete(true);
      }
    }

    rafRef.current = requestAnimationFrame(frame);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); rafRef.current = null; };
  }, [reduced, computeStepPositions, particleBurst, setMarkerAtLengthImmediate]);

  // pointer-based parallax for background decor
  useEffect(() => {
    if (!containerRef.current) return;
    const root = containerRef.current;
    if (reduced) return;
    let raf: number | null = null;
    const onMove = (e: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / rect.width;
      const dy = (e.clientY - cy) / rect.height;

      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        root.style.setProperty("--px", String(dx));
        root.style.setProperty("--py", String(dy));
      });
    };
    root.addEventListener("pointermove", onMove, { passive: true });
    return () => { root.removeEventListener("pointermove", onMove); if (raf) cancelAnimationFrame(raf); };
  }, [reduced]);

  // card tilt: use GSAP tween per-card (overwritable) for smooth GPU-driven motion
  const onCardPointerMove = (i: number, e: React.PointerEvent<HTMLElement>) => {
    if (reduced) return;
    const el = e.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rx = (py - 0.5) * 10;   // rotationX
    const ry = (px - 0.5) * -12;  // rotationY
    const z = 8;

    // kill previous tween for this card and write a new one
    const prev = tiltTweenRefs.current[i];
    if (prev) prev.kill();

    const t = gsap.to(el, {
      rotationX: rx,
      rotationY: ry,
      z,
      transformPerspective: 900,
      transformOrigin: "50% 50%",
      duration: 0.48,
      ease: "power3.out",
      overwrite: true,
      // also lightly animate box-shadow using GSAP plugin support (string anim)
      boxShadow: `${Math.abs(ry) * 1.2}px ${Math.abs(rx) * 0.9}px 36px rgba(2,6,23,0.08)`,
    });

    tiltTweenRefs.current[i] = t;
  };

  const onCardPointerLeave = (i: number, e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget as HTMLElement;
    const prev = tiltTweenRefs.current[i];
    if (prev) prev.kill();
    // return to neutral with one tween for smooth return
    tiltTweenRefs.current[i] = gsap.to(el, {
      rotationX: 0,
      rotationY: 0,
      z: 0,
      duration: 0.52,
      ease: "power3.out",
      boxShadow: "0 10px 30px rgba(2,6,23,0.06)",
    });
  };

  useEffect(() => {
    const onResize = () => {
      const positions = computeStepPositions();
      const len = positions[active] ?? 0;
      setMarkerAtLengthImmediate(len);
    };
    window.addEventListener("resize", onResize);
    setTimeout(onResize, 50);
    return () => window.removeEventListener("resize", onResize);
  }, [active, computeStepPositions, setMarkerAtLengthImmediate]);

  // GSAP reveal for cards when the section scrolls into view (uses GPU transforms too)
  useEffect(() => {
    if (reduced) return;
    if (!containerRef.current) return;

    const cards = cardRefs.current.filter(Boolean) as HTMLElement[];
    if (!cards.length) return;
    if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") return;

    const ctx = gsap.context(() => {
      gsap.killTweensOf(cards);
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current as Element,
          start: "top 82%",
          toggleActions: "play none none none",
        }
      });

      tl.fromTo(
        cards,
        { y: 26, opacity: 0, scale: 0.986, rotationX: 6, transformOrigin: "50% 50%" },
        { y: 0, opacity: 1, scale: 1, rotationX: 0, duration: 0.86, ease: "power3.out", stagger: 0.08 }
      );

      tl.to(cards[Math.min(active, cards.length - 1)], { scale: 1.01, duration: 0.28, ease: "power2.out" }, "-=0.44");

      return () => tl.kill();
    }, containerRef);

    return () => ctx.revert?.();
  }, [active, reduced]);

  const sr = `Step ${active + 1} of ${NUM}: ${STEPS[active].title}`;

  return (
    <section ref={containerRef} id="process" className="min-h-screen py-20 bg-gradient-to-b from-gray-50 to-white/60" style={{ "--px": 0, "--py": 0 } as React.CSSProperties}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-semibold mb-2 text-slate-900">Our Modern Process</h2>
          <p className="text-slate-600 max-w-2xl mx-auto">Crafted motion, depth, and tactile micro-interactions that communicate progress and confidence.</p>
        </div>

        <div className="relative bg-white/60 backdrop-blur-lg rounded-3xl p-5 md:p-6 shadow-xl border border-white/30 overflow-hidden">

          {/* decorative parallax SVG layers */}
          <svg className="pointer-events-none absolute inset-0 w-full h-full" viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden>
            <defs>
              <linearGradient id="bgG" x1="0" x2="1"><stop offset="0" stopColor="#06b6d4" stopOpacity="0.06" /><stop offset="1" stopColor="#7c3aed" stopOpacity="0.06" /></linearGradient>
            </defs>
            <g style={{ transform: 'translateZ(0)' }}>
              <ellipse cx="120" cy="40" rx="260" ry="40" fill="url(#bgG)" style={{ transform: 'translate(calc(var(--px) * 12px), calc(var(--py) * 6px))' }} />
              <ellipse cx="880" cy="120" rx="240" ry="52" fill="url(#bgG)" style={{ transform: 'translate(calc(var(--px) * -10px), calc(var(--py) * -6px))' }} />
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
                  <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#7c3aed" floodOpacity="0.08" />
                </filter>
              </defs>

              <path ref={trackRef} d="M30,120 C150,120 230,20 380,70 C520,120 640,10 820,50 C920,74 970,40 980,40" fill="none" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.08 }} />

              <path ref={fillRef} d="M30,120 C150,120 230,20 380,70 C520,120 640,10 820,50 C920,74 970,40 980,40" fill="none" stroke="url(#g1)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1" filter="url(#softGlow)" style={{ transition: reduced ? "none" : "stroke-dashoffset 220ms linear" }} />

              {/* render dots + inline labels (guarded by trackRef check) */}
              {trackRef.current && STEPS.map((s, i) => {
                const pLen = trackRef.current!.getTotalLength();
                const pos = (i / (NUM - 1)) * pLen;
                const pt = trackRef.current!.getPointAtLength(pos);
                const isActive = i === active;
                const isShown = revealed[i] || complete;
                const opacity = isShown ? 1 : 0.28;
                return (
                  <g key={i} transform={`translate(${pt.x}, ${pt.y})`} onClick={() => jumpToStep(i)} style={{ cursor: "pointer" }}>
                    <circle r={isActive ? 13 : 8} fill={isActive ? "#0f172a" : isShown ? "#fff" : "#f8fafc"} stroke={isActive ? "url(#g1)" : "#e6edf8"} strokeWidth={isActive ? 2.5 : 1.2} style={{ transition: "all 260ms cubic-bezier(.2,1,.22,1)", filter: isActive ? "drop-shadow(0 8px 22px rgba(124,58,237,0.12))" : undefined, opacity }} />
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

            {/* marker overlay — placed by GPU transforms only */}
            <div ref={markerRef} className="pointer-events-none fixed z-50" aria-hidden style={{ left: 0, top: 0, transform: "translate3d(0,0,0) translate(-50%,-50%)" }}>
              <div style={{ width: 56, height: 56, borderRadius: 9999, display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(180deg,#06b6d4,#7c3aed)", border: "3px solid rgba(255,255,255,0.9)", boxShadow: "0 10px 32px rgba(124,58,237,0.12)", willChange: "transform" }}>
                <svg width="18" height="18" viewBox="0 0 24 24" className="block text-white" xmlns="http://www.w3.org/2000/svg"><path d="M2 12h20M14 4l8 8-8 8" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" /></svg>
                <span style={{ position: "absolute", inset: 0, borderRadius: "9999px", boxShadow: "0 0 18px rgba(124,58,237,0.12)", transition: "transform 320ms ease" }} />
              </div>
            </div>
          </div>

          {/* cards grid */}
          <div className="mt-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {STEPS.map((s, i) => {
                const shown = revealed[i] || complete;
                const delay = `${i * 90}ms`;
                return (
                  <article
                    ref={(el) => (cardRefs.current[i] = el)}
                    key={i}
                    tabIndex={0}
                    onPointerMove={(e) => onCardPointerMove(i, e)}
                    onPointerLeave={(e) => onCardPointerLeave(i, e)}
                    onClick={() => jumpToStep(i)}
                    onKeyDown={(e) => { if (e.key === "Enter") jumpToStep(i); }}
                    className={`process-card rounded-2xl border p-4 transform transition-all duration-500 ease-out ${shown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6 pointer-events-none"} ${i === active ? "bg-gradient-to-br from-slate-900/95 to-slate-800/95 text-white border-transparent" : "bg-white/80 text-slate-900 border-white/30"}`}
                    style={{ transitionDelay: shown ? delay : "0ms", backdropFilter: "blur(6px)", willChange: "transform, box-shadow, opacity" }}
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

          {/* compact controls + announce */}
          <div className="mt-6 flex items-center justify-between text-sm text-slate-500">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                {STEPS.map((_, i) => (
                  <button key={i} onClick={() => jumpToStep(i)} aria-label={`Go to step ${i + 1}`} className={`w-3 h-3 rounded-full transition-transform duration-200 ${i === active ? "scale-125 bg-slate-900" : "bg-slate-300 hover:scale-110"}`} />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button onClick={() => { setRevealed(new Array(NUM).fill(false).map((_, i) => i === 0)); setActive(0); setComplete(false); if (trackRef.current) setMarkerAtLengthImmediate(0); }} className="px-4 py-2 border border-gray-300 rounded-lg text-sm">Restart</button>
              <button onClick={() => { setRevealed(new Array(NUM).fill(true)); setComplete(true); if (fillRef.current) fillRef.current.style.strokeDashoffset = "0"; }} className="px-3 py-2 bg-gradient-to-br from-teal-500 to-purple-600 text-white rounded-lg text-sm font-semibold">Show All</button>
            </div>
          </div>

          <div className="sr-only" aria-live="polite" aria-atomic>{sr}</div>

        </div>

        <p className="mt-4 text-center text-sm text-slate-500">Use ← → Home End or number keys 1–{NUM}. Motion reduces for users who prefer reduced motion.</p>
      </div>

      <style>{`
        /* subtle utilities and improved focus rings */
        #process :focus { outline: none; }
        #process article:focus { box-shadow: 0 10px 30px rgba(2,6,23,0.08); transform: translateY(-4px) scale(1.01); }

        /* card 3D and elevated shadow styles */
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

        .marker-pop { transform: translate3d(0,0,0) translate(-50%,-50%) scale(1.08) !important; transition: transform 320ms cubic-bezier(.2,.9,.2,1); }

        @media (prefers-reduced-motion: reduce) {
          .marker-pop { transition: none !important; transform: translate3d(0,0,0) translate(-50%,-50%) !important; }
          article { transition: none !important; }
        }
      `}</style>
    </section>
  );
};

export default Process;
