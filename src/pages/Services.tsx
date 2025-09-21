import React, { useRef, useEffect, useState, useMemo } from 'react';

// ---------------------------
// Data & Types
// ---------------------------
interface ServiceItem {
  title: string;
  description: string;
}

interface Service {
  title: string;
  description: string;
  items: ServiceItem[];
}

const servicesData: Service[] = [
  {
    title: "Personal Portfolio Websites",
    description:
      "Showcase your talent with a fast, responsive site that reflects your personality and professionalism. Every detail—from layout to typography—is tailored to your brand, leaving a lasting impression.",
    items: [
      { title: "Custom Design", description: "(Unique layouts, personalized branding)" },
      { title: "Responsive Development", description: "(Optimized for all devices and screen sizes)" },
      { title: "Performance Focused", description: "(Fast load times, smooth navigation)" },
    ],
  },
  {
    title: "Small Business Websites",
    description:
      "Scalable, SEO-ready websites that help customers find what they need fast. Built for growth, security, and performance—no bloated templates, just clean code and clear results.",
    items: [
      { title: "SEO Integration", description: "(Keyword optimization, Google-friendly structure)" },
      { title: "Scalable Architecture", description: "(Built to grow with your business)" },
      { title: "Security First", description: "(SSL, firewalls, and safe data handling)" },
    ],
  },
  {
    title: "E-commerce Solutions",
    description:
      "High-converting online stores with secure payments, blazing-fast load times, and smooth checkout flows. Designed to build trust and boost sales from the first click.",
    items: [
      { title: "Storefront Design", description: "(Engaging, conversion-focused layouts)" },
      { title: "Secure Payments", description: "(Stripe, Razorpay, PayPal integrations)" },
      { title: "Optimized Checkout", description: "(Seamless, user-friendly shopping experience)" },
    ],
  },
  {
    title: "Healthcare & Medical Platforms",
    description:
      "HIPAA-compliant, ADA-accessible websites with encrypted patient portals and secure forms. Built to protect sensitive data and inspire confidence in your care.",
    items: [
      { title: "HIPAA Compliance", description: "(Secure handling of patient data)" },
      { title: "Accessibility", description: "(ADA standards, screen reader support)" },
      { title: "Patient Portals", description: "(Encrypted forms, appointment systems)" },
    ],
  },
  {
    title: "Performance & Security Optimization",
    description:
      "We fine-tune speed and security behind the scenes—CDNs, caching, SSL, firewalls—so your site runs fast and stays safe, 24/7.",
    items: [
      { title: "Speed Optimization", description: "(CDN, caching, compression)" },
      { title: "Robust Security", description: "(SSL, firewalls, DDoS protection)" },
      { title: "Monitoring", description: "(Uptime checks, 24/7 reliability)" },
    ],
  },
  {
    title: "Ongoing Support & Maintenance",
    description:
      "We don’t just launch and leave. Expect regular updates, backups, and fast fixes—so your site stays fresh, secure, and ready to grow with you.",
    items: [
      { title: "Regular Updates", description: "(Security patches, feature enhancements)" },
      { title: "Automated Backups", description: "(Daily/weekly backups for peace of mind)" },
      { title: "Dedicated Support", description: "(Quick fixes, long-term assistance)" },
    ],
  },
];

const OVERLAP_PEEK = '3rem'; // peek amount for desktop stacking

// ---------------------------
// Helpers: easing + transform cache
// ---------------------------
const easeOutCirc = (t: number) => {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return Math.sqrt(1 - Math.pow(t - 1, 2));
};

const TRANSFORM_CACHE = new Map<number, string>();
for (let i = 0; i <= 200; i++) {
  TRANSFORM_CACHE.set(i, `translate3d(0,${i}px,0)`);
}

// ---------------------------
// Component
// ---------------------------
const Services: React.FC = () => {
  const serviceRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [isDesktop, setIsDesktop] = useState<boolean>(false);

  // Animation & observation refs
  const observerRef = useRef<IntersectionObserver | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const activeAnims = useRef(new Map<HTMLElement, { start: number; duration: number; fromY: number; toY: number }>());
  const finished = useRef(new WeakSet<HTMLElement>());

  const stickyPositions = useMemo(
    () =>
      servicesData.map((_, index) => ({
        top: `calc(10vh + ${index * 5}em)`,
        marginBottom: `${(servicesData.length - index - 1) * 5}rem`,
      })),
    []
  );

  // Resize handler
  useEffect(() => {
    const checkDesktop = () => setIsDesktop(window.innerWidth >= 768);
    checkDesktop();

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const handleResize = () => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(checkDesktop, 120);
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  // Animation & IntersectionObserver setup (animations only on md+)
  useEffect(() => {
    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }
    if (rafIdRef.current !== null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    activeAnims.current.clear();
    finished.current = new WeakSet<HTMLElement>();

    // If not desktop, reset transforms and don't animate (still sticky though)
    if (!isDesktop) {
      serviceRefs.current.forEach((el) => {
        if (el) {
          el.style.transform = '';
          el.style.willChange = '';
        }
      });
      return;
    }

    // prepare desktop animations
    serviceRefs.current.forEach((el) => {
      if (el && !finished.current.has(el)) {
        el.style.transform = 'translate3d(0,200px,0)';
        el.style.willChange = 'transform';
      }
    });

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const target = entry.target as HTMLElement;
          if (entry.isIntersecting && !finished.current.has(target)) {
            startAnimationFor(target);
          }
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -20% 0px',
        threshold: 0,
      }
    );

    serviceRefs.current.forEach((el) => {
      if (el) obs.observe(el);
    });

    observerRef.current = obs;

    return () => {
      obs.disconnect();
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [isDesktop]);

  const startAnimationFor = (el: HTMLElement) => {
    if (finished.current.has(el) || activeAnims.current.has(el)) return;

    activeAnims.current.set(el, {
      start: performance.now(),
      duration: 1000,
      fromY: 200,
      toY: 0,
    });

    if (rafIdRef.current === null) {
      rafIdRef.current = requestAnimationFrame(tick);
    }
  };

  const tick = (now?: number) => {
    const current = now ?? performance.now();

    activeAnims.current.forEach((anim, el) => {
      const elapsed = current - anim.start;
      const t = Math.min(1, Math.max(0, elapsed / anim.duration));
      const eased = easeOutCirc(t);
      const y = Math.round(anim.fromY + (anim.toY - anim.fromY) * eased);

      el.style.transform = TRANSFORM_CACHE.get(y) || `translate3d(0,${y}px,0)`;

      if (t >= 1) {
        el.style.transform = 'translate3d(0,0,0)';
        el.style.willChange = '';
        finished.current.add(el);
        activeAnims.current.delete(el);
      }
    });

    if (activeAnims.current.size > 0) {
      rafIdRef.current = requestAnimationFrame(tick);
    } else {
      rafIdRef.current = null;
    }
  };

  // cleanup
  useEffect(() => {
    return () => {
      if (observerRef.current) observerRef.current.disconnect();
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, []);

  // ---------------------------
  // Render
  // ---------------------------
  // We set a default --navbar-offset on the container so sticky items on phones won't be hidden.
  // If your app uses a fixed navbar, override --navbar-offset where the navbar is rendered.
  const rootStyle: React.CSSProperties = {
    // default offset for sticky top (mobile safe)
    // Override it in CSS or parent when you have a fixed navbar.
    ['--navbar-offset' as any]: '56px',
  };

  return (
    <section id="services" style={rootStyle} className="min-h-screen bg-white text-gray-900">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="text-center">
          <p className="text-sm sm:text-base text-gray-500 mb-3 tracking-widest">Behind the scene, Beyond the screen</p>

          <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-extrabold text-gray-900 mb-6">
            Services
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-gray-700 max-w-3xl mx-auto leading-relaxed">
            I build secure, high-performance full-stack apps with smooth UX to drive growth not headaches.
          </p>
        </div>
      </div>

      {/* Services list */}
      {servicesData.map((service, index) => {
        // Sticky always enabled. For mobile the peek stacking is disabled (no negative margin) to preserve flow.
        const cardStyle: React.CSSProperties = {
          top: `calc(var(--navbar-offset, 56px) + 0.5rem)`, // safe top for sticky across all viewports
          zIndex: index + 1,
          // only apply negative overlap margin on md+ for visual stacking
          ...(isDesktop ? { marginBottom: `-${OVERLAP_PEEK}` } : {}),
        };

        return (
          <div
            ref={(el) => (serviceRefs.current[index] = el)}
            key={index}
            // sticky always applied so phones get sticky, too
            className={`sticky mx-4 sm:mx-6 lg:mx-8 pt-6 pb-12`}
            style={cardStyle}
          >
            <div className="max-w-7xl mx-auto">
              <div className="relative rounded-3xl border border-gray-200/60 bg-white/95 px-4 sm:px-6 md:px-10 py-8 sm:py-10 shadow-sm">
                {/* Decorative inner lines */}
                <div className="pointer-events-none absolute inset-x-6 top-20 h-px bg-gray-200/50" />
                <div className="pointer-events-none absolute inset-x-6 bottom-20 h-px bg-gray-200/40" />

                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 md:gap-8">
                  <div className="flex-1 pr-0 md:pr-12 lg:pr-24">
                    <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-bold text-gray-900 mb-3 sm:mb-4">
                      {service.title}
                    </h2>

                    <div className="w-full h-px bg-gray-200/60 mb-4 sm:mb-6" />

                    <p className="text-sm sm:text-base md:text-lg text-gray-700 leading-relaxed max-w-3xl pb-4">
                      {service.description}
                    </p>

                    <div className="flex flex-col gap-3 text-sm sm:text-base md:text-lg text-gray-600">
                      {service.items.map((item, itemIndex) => (
                        <div key={`item-${index}-${itemIndex}`}>
                          <h3 className="flex items-center">
                            <span className="mr-4 sm:mr-8 text-xs sm:text-sm text-gray-400 font-mono">0{itemIndex + 1}</span>
                            <span className="font-medium">{item.title}</span>
                          </h3>
                          <p className="ml-8 sm:ml-12 text-xs sm:text-sm text-gray-500">{item.description}</p>
                          {itemIndex < service.items.length - 1 && <div className="w-full h-px my-3 bg-gray-100" />}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Action button: in-flow on small screens, absolute on md+ */}
                  <div className="w-full md:w-auto flex md:block md:flex-none">
                    <button
                      className={
                        'group inline-flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ' +
                        'w-full md:w-12 lg:w-16 h-12 md:h-12 lg:h-16 min-h-[44px] md:min-h-0 ' +
                        'bg-gray-900 hover:bg-gray-800 transition-all duration-200 text-white ' +
                        'md:absolute md:right-6 md:top-1/2 md:-translate-y-1/2'
                      }
                      aria-label={`Learn more about ${service.title}`}
                    >
                      <svg
                        className="w-5 h-5 md:w-5 md:h-5 text-white group-hover:rotate-45 transition-transform duration-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17L17 7M17 7H7M17 7V17" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
};

export default Services;
