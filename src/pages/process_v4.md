// src/pages/Process.tsx
import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";

const STEPS = [
  {
    title: "Discovery",
    body:
      "Deep research and collaborative strategy to define goals, audience, and technical scope. We prioritise user needs, business outcomes, and measurable success criteria.",
  },
  {
    title: "UX & Design",
    body:
      "Conversion-minded wireframes and polished UI that guide users, reduce friction, and reinforce brand trust across screens.",
  },
  {
    title: "Development",
    body:
      "Robust, secure code with audit-ready structure and optimized assets for reliability and performance at scale.",
  },
  {
    title: "Testing & Launch",
    body:
      "Cross-device testing, performance tuning, and analytics-first launch plans so your release is confident and measurable.",
  },
  {
    title: "Ongoing Support",
    body:
      "Active monitoring, iterative improvements, and fast incident response to keep your product healthy as it grows.",
  },
];

const SVG_PATH =
  "M30,120 C150,120 230,20 380,70 C520,120 640,10 820,50 C920,74 970,40 980,40";

const Process: React.FC = () => {
  const pathRef = useRef<SVGPathElement | null>(null);
  const fillRef = useRef<SVGPathElement | null>(null);
  const markerRef = useRef<SVGGElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  // Use HTMLElement for article refs (TypeScript DOM lib ships this)
  const cardsRef = useRef<Array<HTMLElement | null>>([]);

  // we only need the setter (GSAP onUpdate uses setProgress). Avoid unused-variable eslint error.
  const [, setProgress] = useState(0);
  const [revealed, setRevealed] = useState<boolean[]>(
    () => new Array(STEPS.length).fill(false).map((v, i) => i === 0)
  );

  const prefersReduced =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // initialize stroke-dash for fill path
  useEffect(() => {
    if (!pathRef.current || !fillRef.current) return;
    const total = pathRef.current.getTotalLength();
    fillRef.current.style.strokeDasharray = `${total}`;
    fillRef.current.style.strokeDashoffset = `${total}`;
  }, []);

  // intersection observer to start GSAP timeline when section is visible
  useEffect(() => {
    if (typeof window === "undefined") return;
    const el = sectionRef.current;
    if (!el) return;

    const total = pathRef.current ? pathRef.current.getTotalLength() : 0;
    let started = false;

    const startAnimation = () => {
      if (started) return;
      started = true;

      if (prefersReduced) {
        // reduced-motion fallback: reveal all
        setRevealed(new Array(STEPS.length).fill(true));
        setProgress(1);
        if (fillRef.current) fillRef.current.style.strokeDashoffset = "0";
        cardsRef.current.forEach((c) => {
          if (c) {
            c.style.opacity = "1";
            c.style.transform = "translateY(0) rotateX(0)";
          }
        });
        return;
      }

      const proxy = { v: 0 } as { v: number };
      const tl = gsap.timeline();

      tl.to(proxy, {
        v: 1,
        duration: 3.2,
        ease: "power2.inOut",
        onUpdate() {
          const v = proxy.v;
          setProgress(v);
          if (fillRef.current) fillRef.current.style.strokeDashoffset = `${Math.round(total * (1 - v))}`;

          if (pathRef.current && markerRef.current) {
            const len = Math.max(0, Math.min(total, total * v));
            const pt = pathRef.current.getPointAtLength(len);
            markerRef.current.setAttribute("transform", `translate(${pt.x}, ${pt.y})`);
          }

          // reveal cards progressively as the path reaches their fraction
          for (let i = 0; i < STEPS.length; i++) {
            const frac = i / (STEPS.length - 1);
            if (v >= frac) {
              setRevealed((prev) => {
                if (prev[i]) return prev;
                const next = [...prev];
                next[i] = true;
                return next;
              });
            }
          }
        },
      });

      // animate cards with 3D pop
      tl.to(
        cardsRef.current,
        {
          y: 0,
          opacity: 1,
          rotationX: 0,
          duration: 0.9,
          stagger: 0.12,
          ease: "power3.out",
        },
        "-=0.6"
      );

      // subtle lift of last card
      tl.to(
        cardsRef.current[cardsRef.current.length - 1],
        {
          y: -6,
          duration: 0.6,
          ease: "power1.out",
        },
        ">"
      );
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) startAnimation();
        });
      },
      { threshold: 0.32 }
    );

    io.observe(el);

    return () => {
      io.disconnect();
      gsap.killTweensOf("*");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefersReduced]);

  // 3D tilt handlers on each card
  function handleCardMove(e: React.MouseEvent, idx: number) {
    const node = cardsRef.current[idx];
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    const rx = (-dy / (rect.height / 2)) * 6; // rotateX
    const ry = (dx / (rect.width / 2)) * 8; // rotateY

    gsap.to(node, { rotationX: rx, rotationY: ry, duration: 0.35, ease: "power1.out", transformPerspective: 800 });
  }
  function handleCardLeave(idx: number) {
    const node = cardsRef.current[idx];
    if (!node) return;
    gsap.to(node, { rotationX: 0, rotationY: 0, duration: 0.5, ease: "power2.out" });
  }

  return (
    <section ref={sectionRef} className="min-h-screen bg-gray-50 font-inter pt-20 pb-16">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-semibold mb-2 text-gray-900">Our Modern Process</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">Crafted motion, depth, and tactile micro-interactions that communicate progress and confidence.</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-lg relative overflow-hidden">
          <div className="absolute left-6 top-8 w-72 h-36 rounded-full bg-gradient-to-r from-blue-50 to-transparent opacity-70 transform -rotate-12 blur-3xl -z-10" />
          <div className="absolute right-8 top-12 w-96 h-44 rounded-full bg-gradient-to-r from-purple-50 to-transparent opacity-70 blur-3xl -z-10" />
          <div className="absolute left-24 bottom-10 w-96 h-36 rounded-full bg-gradient-to-tr from-teal-50 to-transparent opacity-60 blur-3xl -z-10" />

          <div className="w-full">
            <svg viewBox="0 0 1000 160" className="w-full h-40 md:h-48">
              <defs>
                <linearGradient id="gradFill2" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
                <filter id="soft" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="8" />
                </filter>
              </defs>

              {/* base track */}
              <path
                ref={pathRef}
                d={SVG_PATH}
                fill="none"
                stroke="#111827"
                strokeWidth={4}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ opacity: 0.08 }}
              />

              {/* fill path (animated) */}
              <path
                ref={fillRef}
                d={SVG_PATH}
                fill="none"
                stroke="url(#gradFill2)"
                strokeWidth={6}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ filter: "url(#soft)" }}
              />

              {/* marker follows path (animated via GSAP) */}
              <g ref={(el) => (markerRef.current = el)} transform={`translate(30, 120)`}>
                <circle r={18} fill="url(#gradFill2)" stroke="#fff" strokeWidth={3} />
                <path d="M-4 -3 L6 0 L-4 3 Z" fill="#fff" transform="translate(6,0) rotate(0)" />
              </g>
            </svg>

            {/* cards area */}
            <div className="mt-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                {STEPS.map((s, i) => {
                  const isCardRevealed = revealed[i];
                  const isLast = i === STEPS.length - 1;
                  return (
                    <article
                      key={i}
                      ref={(el) => (cardsRef.current[i] = el)}
                      onMouseMove={(e) => handleCardMove(e, i)}
                      onMouseLeave={() => handleCardLeave(i)}
                      style={{
                        transformStyle: "preserve-3d",
                        perspective: 900,
                        boxShadow: isCardRevealed ? "0 30px 60px rgba(2,6,23,0.18)" : "0 12px 28px rgba(15,23,42,0.06)",
                        willChange: "transform, box-shadow",
                        opacity: isCardRevealed ? 1 : 0,
                        transform: isCardRevealed ? "translateY(0) rotateX(0)" : "translateY(18px) rotateX(8deg)",
                        transition: "opacity .6s ease, transform .6s cubic-bezier(.2,.9,.2,1)",
                        zIndex: 10,
                        background: isLast && isCardRevealed ? "#0f172a" : undefined,
                      }}
                      className={`relative rounded-xl p-6 ${isLast && isCardRevealed ? "text-white" : "text-slate-800"} cursor-pointer`}
                      aria-current={isCardRevealed}
                    >
                      <div
                        className="absolute -left-8 -top-6 w-40 h-28 rounded-full opacity-40 blur-2xl pointer-events-none"
                        style={{
                          background: i % 2 === 0 ? "radial-gradient(closest-side,#e0f2fe,transparent)" : "radial-gradient(closest-side,#f3e8ff,transparent)",
                          zIndex: 0,
                        }}
                      />

                      <div style={{ position: "relative", zIndex: 10 }} className="flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-xs uppercase tracking-wide text-slate-400">Phase {i + 1}</div>
                            <h4 className={`mt-1 font-semibold text-lg ${isLast && isCardRevealed ? "text-white" : "text-slate-900"}`}>{s.title}</h4>
                          </div>

                          <div
                            className={`ml-4 inline-flex items-center justify-center w-9 h-9 rounded-lg font-medium text-sm ${
                              isLast && isCardRevealed ? "bg-white text-slate-900" : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {i + 1}
                          </div>
                        </div>

                        <p className={`text-sm leading-relaxed ${isLast && isCardRevealed ? "text-white/90" : "text-slate-600"}`}>{s.body}</p>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 text-center text-sm text-gray-500">Cards are arranged for clarity — titles, phase badges, and professional descriptions. This version starts its animation when the section scrolls into view, includes 3D card tilt, deeper shadows, and removes controls and points.</div>
      </div>
    </section>
  );
};

export default Process;
