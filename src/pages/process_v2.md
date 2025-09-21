import React, { useEffect, useRef, useState } from "react";

const STEPS = [
  { title: "Discovery", icon: "🔍", body: "We begin with deep research and collaborative strategy sessions to uncover your goals, audience, and technical needs. A crystal-clear roadmap ensures every decision aligns with business outcomes." },
  { title: "UX & Design", icon: "🎨", body: "Using conversion-optimized wireframes and brand-aligned visuals, we craft interfaces that guide users effortlessly and build trust while reducing friction." },
  { title: "Development", icon: "💻", body: "We hand-code your site with precision—minified assets, secure frameworks, and audit-ready architecture so it performs exactly as designed." },
  { title: "Testing & Launch", icon: "🧪", body: "We test across devices, squash bugs, fine-tune performance, and launch with analytics and SEO active so you hit the ground running." },
  { title: "Ongoing Support", icon: "🔧", body: "Post-launch monitoring, proactive updates, and rapid issue resolution keep your site fast, secure and conversion-ready as you grow." },
];

const Process: React.FC = () => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const trackRef = useRef<SVGPathElement | null>(null); // faint gray base
  const fillRef = useRef<SVGPathElement | null>(null); // colored "liquid" fill
  const markerRef = useRef<HTMLDivElement | null>(null);

  const rafRef = useRef<number | null>(null);

  const [active, setActive] = useState(0);
  const [isRunning, setIsRunning] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [revealed, setRevealed] = useState<boolean[]>(() => new Array(STEPS.length).fill(false).map((v, i) => i === 0));

  const prefersReduced = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // compute step positions (lengths along path)
  const computeStepPositions = (): number[] => {
    if (!trackRef.current) return STEPS.map((_, i) => i * 1);
    const totalLen = trackRef.current.getTotalLength();
    const stepCount = STEPS.length;
    const stepPositions: number[] = [];
    for (let i = 0; i < stepCount; i++) {
      const fraction = i / (stepCount - 1);
      stepPositions.push(fraction * totalLen);
    }
    return stepPositions;
  };

  // set marker overlay position using viewBox coordinates
  const setMarkerAtLength = (dLen: number) => {
    if (!trackRef.current || !markerRef.current || !svgRef.current || !fillRef.current) return;
    const path = trackRef.current;
    const marker = markerRef.current;
    const fill = fillRef.current;

    const pt = path.getPointAtLength(dLen);
    const svgRect = svgRef.current.getBoundingClientRect();
    const svgViewBox = svgRef.current.viewBox.baseVal;

    const scaleX = svgRect.width / svgViewBox.width;
    const scaleY = svgRect.height / svgViewBox.height;
    const pixelX = svgRect.left + pt.x * scaleX;
    const pixelY = svgRect.top + pt.y * scaleY;

    marker.style.left = `${pixelX}px`;
    marker.style.top = `${pixelY}px`;
    marker.style.transform = `translate(-50%, -50%)`;

    // rotate marker to path tangent using the separate rotate property so our scale transitions are not clobbered
    const totalLen = path.getTotalLength();
    const epsilon = Math.min(12, totalLen * 0.02);
    const ahead = Math.min(dLen + epsilon, totalLen);
    const ptAhead = path.getPointAtLength(ahead);
    const dx = (ptAhead.x - pt.x) * scaleX;
    const dy = (ptAhead.y - pt.y) * scaleY;
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);
    // some browsers support style.rotate; use it to avoid overwriting transform used by pop/arrived classes
    try {
      (marker.style as any).rotate = `${angle}deg`;
    } catch (e) {
      // fallback: append rotate inside transform
      marker.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
    }

    // update fill stroke so it looks like liquid filling left->right
    const total = path.getTotalLength();
    const fillOffset = Math.max(0, total - dLen);
    fill.style.strokeDashoffset = `${fillOffset}`;

    marker.style.transition = 'none';
  };

  // click jump
  const setMarkerToStep = (stepIndex: number) => {
    if (!trackRef.current || !fillRef.current) return;
    const total = trackRef.current.getTotalLength();
    const fraction = stepIndex / (STEPS.length - 1);
    const lenAt = fraction * total;
    // move marker immediately
    setMarkerAtLength(lenAt);
    setActive(stepIndex);
    setIsRunning(false);
    setRevealed((prev) => {
      const next = [...prev];
      next[stepIndex] = true;
      return next;
    });
    setShowAll(false);
  };

  useEffect(() => {
    if (!trackRef.current || !fillRef.current || !markerRef.current || !svgRef.current) return;
    if (prefersReduced) {
      // reveal quickly without motion
      let idx = 0;
      const stepPos = computeStepPositions();
      const interval = setInterval(() => {
        setActive(idx);
        setMarkerAtLength(stepPos[Math.min(idx, stepPos.length - 1)]);
        setRevealed((prev) => {
          const next = [...prev];
          next[Math.min(idx, STEPS.length - 1)] = true;
          return next;
        });
        idx++;
        if (idx >= STEPS.length) {
          clearInterval(interval);
          setTimeout(() => {
            setShowAll(true);
            setIsRunning(false);
          }, 300);
        }
      }, 650);
      return () => clearInterval(interval);
    }

    let cancelled = false;
    let localRaf: number | null = null;

    const path = trackRef.current!;
    const fill = fillRef.current!;
    const totalLen = path.getTotalLength();

    // initialize fill stroke so none is visible
    fill.style.strokeDasharray = `${totalLen}`;
    fill.style.strokeDashoffset = `${totalLen}`;
    fill.style.transition = 'none';

    const stepPositions = computeStepPositions();

    function animateDraw(duration = 900): Promise<void> {
      return new Promise((resolve) => {
        const start = performance.now();
        function drawFrame(now: number) {
          if (cancelled) return resolve();
          const elapsed = now - start;
          const t = Math.min(1, elapsed / duration);
          const eased = easeOutCubic(t);
          fill.style.strokeDashoffset = `${Math.round(totalLen * (1 - eased))}`;
          if (t < 1) {
            localRaf = requestAnimationFrame(drawFrame);
            rafRef.current = localRaf;
          } else {
            resolve();
          }
        }
        localRaf = requestAnimationFrame(drawFrame);
        rafRef.current = localRaf;
      });
    }

    function animateMarker(duration = 4200): Promise<void> {
      return new Promise((resolve) => {
        let lastReportedStep = -1;
        const start = performance.now();
        function frame(now: number) {
          if (cancelled) return resolve();
          const elapsed = now - start;
          const t = Math.min(1, elapsed / duration);
          const eased = easeInOutQuad(t);
          const currentLen = totalLen * eased;

          setMarkerAtLength(currentLen);

          for (let i = 0; i < stepPositions.length; i++) {
            if (currentLen >= stepPositions[i] && lastReportedStep < i) {
              lastReportedStep = i;
              setActive(i);
              setRevealed((prev) => {
                const next = [...prev];
                next[i] = true;
                return next;
              });

              markerRef.current?.classList.add('marker-pop');
              setTimeout(() => markerRef.current?.classList.remove('marker-pop'), 300);
            }
          }

          if (t < 1) {
            localRaf = requestAnimationFrame(frame);
            rafRef.current = localRaf;
          } else {
            setMarkerAtLength(totalLen);
            setActive(STEPS.length - 1);
            resolve();
          }
        }
        localRaf = requestAnimationFrame(frame);
        rafRef.current = localRaf;
      });
    }

    (async function runSequence() {
      // start marker at 0
      setMarkerAtLength(0);
      setActive(0);

      await animateDraw(900);
      await animateMarker(4200);

      markerRef.current?.classList.add('marker-arrived');
      await sleep(520);
      markerRef.current?.classList.remove('marker-arrived');

      if (!cancelled) {
        setShowAll(true);
        setRevealed(new Array(STEPS.length).fill(true));
        setIsRunning(false);
      }
    })();

    return () => {
      cancelled = true;
      if (localRaf) cancelAnimationFrame(localRaf);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [prefersReduced]);

  // keep cards visible when active changes (recompute revealed state is handled in animation and clicks)

  return (
    <section id="about" className="min-h-screen bg-white font-inter pt-20 pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-6">
          <h2 className="text-3xl md:text-4xl font-semibold mb-2 text-gray-900">🚀 Our Proven Process</h2>
          <p className="text-gray-700 max-w-2xl mx-auto">We don't just build websites—we engineer digital experiences that convert, scale, and endure.</p>
        </div>

        <div className="w-full mb-8">
          <div className="bg-white rounded-xl p-4 shadow-sm relative">
            <svg ref={svgRef} viewBox="0 0 1000 160" className="w-full h-40" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="gradFill" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>

              {/* faint base track */}
              <path
                ref={trackRef}
                d="M30,120 C150,120 230,20 380,70 C520,120 640,10 820,50 C920,74 970,40 980,40"
                fill="none"
                stroke="#111827"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ opacity: 0.12 }}
              />

              {/* colored fill path (on top) - we'll animate strokeDashoffset on this */}
              <path
                ref={fillRef}
                d="M30,120 C150,120 230,20 380,70 C520,120 640,10 820,50 C920,74 970,40 980,40"
                fill="none"
                stroke="url(#gradFill)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* anchor circles & inline labels/icons rendered directly in the SVG so they sit along the path */}
              {trackRef.current && (
                STEPS.map((s, i) => {
                  const fraction = i / (STEPS.length - 1);
                  const pathLength = trackRef.current!.getTotalLength();
                  const lenAt = fraction * pathLength;
                  const pt = trackRef.current!.getPointAtLength(lenAt);
                  const isActive = i === active;
                  const isFullyVisible = revealed[i] || isActive || showAll;
                  return (
                    <g key={i} transform={`translate(${pt.x}, ${pt.y})`} style={{ cursor: 'pointer' }} onClick={() => setMarkerToStep(i)}>
                      {/* dot */}
                      <circle r={isActive ? 12 : 8} fill={isActive ? '#111827' : isFullyVisible ? '#ffffff' : '#f9fafb'} stroke={isActive ? '#111827' : '#d1d5db'} strokeWidth={isActive ? 2.2 : 1.2} style={{ transition: 'all 0.28s ease', opacity: isFullyVisible ? 1 : 0.36 }} />
                      <text x={0} y={4} fontSize={isActive ? 10 : 8} textAnchor="middle" fill={isActive ? '#fff' : '#374151'} style={{ fontWeight: 700, transition: 'all 0.28s ease', opacity: isFullyVisible ? 1 : 0.36 }}>{i + 1}</text>

                      {/* inline label: small pill with icon + title to the right of the dot */}
                      <g transform={`translate(${18}, ${-20})`} aria-hidden>
                        <rect x={-6} y={-12} rx={8} ry={8} width={180} height={28} fill={isActive ? '#111827' : '#ffffff'} stroke={isActive ? '#111827' : '#e5e7eb'} style={{ opacity: isFullyVisible ? 1 : 0.28, transition: 'all 0.28s ease' }} />
                        <text x={8} y={6} fontSize={12} fontWeight={700} fill={isActive ? '#fff' : '#111827'} style={{ pointerEvents: 'none' }}>{s.icon} {s.title}</text>
                      </g>
                    </g>
                  );
                })
              )}
            </svg>

            {/* Marker overlay (fixed) */}
            <div ref={markerRef} className="pointer-events-none fixed z-50" style={{ left: 0, top: 0 }} aria-hidden>
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 border-3 border-white flex items-center justify-center text-sm shadow-2xl">
                <svg width="18" height="18" viewBox="0 0 24 24" className="block text-white" xmlns="http://www.w3.org/2000/svg"><path d="M2 12h20M14 4l8 8-8 8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>
              </div>
            </div>

            <style>{`
              .marker-pop { transform: scale(1.28) !important; transition: transform 0.32s cubic-bezier(0.2,1,0.22,1); box-shadow: 0 12px 32px rgba(59,130,246,0.28); }
              .marker-arrived { box-shadow: 0 16px 44px rgba(59,130,246,0.38); transform: scale(1.08) !important; transition: all 0.45s ease-out; }
            `}</style>
          </div>
        </div>

        {/* cards (they reveal one-by-one and stay visible) */}
        <div className="mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {STEPS.map((s, i) => {
              const isCardRevealed = revealed[i] || showAll;
              return (
                <article key={i} className={`rounded-lg border p-4 transform transition-all duration-500 ease-out ${isCardRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6 pointer-events-none'} ${i === active ? 'bg-gray-900 text-white border-gray-700 shadow-lg' : 'bg-white text-gray-800 border-gray-200'}`} aria-current={i === active}>
                  <div className="flex items-start gap-3">
                    <div className={`flex-none w-11 h-11 rounded-md flex items-center justify-center text-lg ${i === active ? 'bg-white text-gray-900' : 'bg-gray-100 text-gray-700'}`}>
                      <span>{s.icon}</span>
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

        <div className="mt-4 text-sm text-gray-500 text-center">Cards reveal as the journey progresses — they remain visible after being revealed. Click a dot or inline label to jump to any step.</div>
      </div>
    </section>
  );
};

// helpers
function sleep(ms: number): Promise<void> { return new Promise((res) => setTimeout(res, ms)); }
function easeOutCubic(t: number) { return 1 - Math.pow(1 - t, 3); }
function easeInOutQuad(t: number) { return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; }

export default Process;
