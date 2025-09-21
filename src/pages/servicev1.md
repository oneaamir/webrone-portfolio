import React, { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP plugins
gsap.registerPlugin(ScrollTrigger);

// Service data structure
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
    title: "FullStack Development",
    description: "Your business deserves a fast, secure, and future-proof digital foundation. I develop custom web apps with clean architecture, optimized databases, and seamless integrations—ensuring reliability at every layer.",
    items: [
      {
        title: "Backend Engineering",
        description: "(REST/GraphQL APIs, Microservices, Auth Systems)",
      },
      {
        title: "Frontend Excellence", 
        description: "(React, Vue, TypeScript, Interactive UI/UX)",
      },
      {
        title: "Database Design",
        description: "(SQL/NoSQL Optimization, Scalable Structures)",
      },
    ],
  },
  {
    title: "DevOps & Cloud Solutions",
    description: "Deploying software shouldn't be a gamble. I automate infrastructure, enforce security, and leverage cloud platforms (AWS/Azure) to keep your app running smoothly—24/7, at any scale.",
    items: [
      {
        title: "CI/CD Pipelines",
        description: "(GitHub Actions, Docker, Kubernetes)",
      },
      {
        title: "Server Management",
        description: "(Linux, Nginx, Load Balancing)",
      },
      {
        title: "Performance Tuning",
        description: "(Caching, Compression, Lighthouse 90+ Scores)",
      },
    ],
  },
  {
    title: "UI/UX Design",
    description: "Great design is invisible—it just works. I create intuitive, accessible interfaces that users love and businesses trust. From wireframes to pixel-perfect implementations, every detail matters.",
    items: [
      {
        title: "User Research",
        description: "(User Testing, Personas, Journey Mapping)",
      },
      {
        title: "Interface Design",
        description: "(Figma, Prototyping, Design Systems)",
      },
      {
        title: "Accessibility",
        description: "(WCAG Compliance, Screen Reader Support)",
      },
    ],
  },
  {
    title: "Digital Strategy",
    description: "Technology without strategy is just expensive complexity. I help businesses align their digital initiatives with real goals, creating measurable impact through thoughtful planning and execution.",
    items: [
      {
        title: "Technical Consulting",
        description: "(Architecture Review, Technology Selection)",
      },
      {
        title: "Project Management",
        description: "(Agile Methodologies, Team Coordination)",
      },
      {
        title: "Growth Optimization",
        description: "(Analytics, A/B Testing, Performance Metrics)",
      },
    ],
  },
];

const Services = () => {
  const serviceRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [isDesktop, setIsDesktop] = useState(false);

  // Check if desktop on mount and resize
  useEffect(() => {
    const checkDesktop = () => {
      setIsDesktop(window.innerWidth >= 768);
    };
    
    checkDesktop();
    window.addEventListener('resize', checkDesktop);
    
    return () => window.removeEventListener('resize', checkDesktop);
  }, []);

  // GSAP Animations (polished)
  useEffect(() => {
    const ctx = gsap.context(() => {
      // Kill existing triggers
      ScrollTrigger.getAll().forEach((st) => st.kill());

      // Smooth reveal for each service card
      serviceRefs.current.forEach((el) => {
        if (!el) return; // Null check for safety

        // Ensure element has subtle GPU compositing and will-change during animation for smoother frames
        const setWillChange = () => { gsap.set(el, { willChange: 'transform, opacity' }); };
        const clearWillChange = () => { gsap.set(el, { willChange: 'auto' }); };

        // Create a timeline so we can sequence subtle child fades with the main translation
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: 'top 80%',
            toggleActions: 'play none none reverse',
            // markers: true, // uncomment while debugging
          },
          defaults: { ease: 'power3.out' },
        });

        // set initial state (non-destructive to markup)
        tl.call(setWillChange, [], 0);

        // Main reveal: move up from 200px with opacity fade — duration slightly shorter but eased for natural feel
        tl.from(el, {
          y: 200,
          autoAlpha: 0,           // combined opacity + visibility control
          duration: 0.92,
          ease: 'circ.out',      // still using circ.out for the final subtle deceleration
          immediateRender: false,
          overwrite: 'auto',
          force3D: true,
        }, 0);

        // Subtle staggered reveal for common child typographic elements to add polish (doesn't change structure)
        const children = (el as HTMLElement).querySelectorAll<HTMLElement>('h2, p, h3, .ml-12, .group');
        if (children && children.length) {
          tl.from(children, {
            y: 18,
            autoAlpha: 0,
            duration: 0.6,
            ease: 'power2.out',
            stagger: 0.06,
            immediateRender: false,
          }, 0.08);
        }

        // Clean up will-change after animation completes to avoid persistent GPU compositing
        tl.call(clearWillChange, [], '+=0.12');
      });

    });

    return () => ctx.revert();
  }, [isDesktop]);

  return (
    <section id="services" className="min-h-screen bg-white text-gray-900">
      {/* Header Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <p className="text-lg text-gray-500 mb-4 tracking-widest">
            Behind the scene, Beyond the screen
          </p>
          <h1 className="text-6xl md:text-7xl lg:text-8xl font-extrabold text-gray-900 mb-8">
            Services
          </h1>
          <p className="text-xl md:text-2xl text-gray-700 max-w-4xl mx-auto leading-relaxed">
            I build secure, high-performance full-stack apps with smooth UX to drive growth not headaches.
          </p>
        </div>
      </div>
      
      {/* Service cards mapping with progressive sticky positioning */}
      {servicesData.map((service, index) => (
                <div
          // CRITICAL: Assign ref for GSAP animations
          ref={(el) => (serviceRefs.current[index] = el)}
          key={index}
          className="sticky mx-4 sm:mx-6 lg:mx-8 pt-6 pb-12"
          style={
            isDesktop
              ? {
                  // Desktop: Progressive sticky positioning
                  top: `calc(10vh + ${index * 5}em)`,
                  marginBottom: `${(servicesData.length - index - 1) * 5}rem`,
                }
              : { 
                  // Mobile: Static positioning (no sticky)
                  top: 0 
                }
          }
        >
          <div className="max-w-7xl mx-auto">
            <div className="relative rounded-3xl border border-gray-200/60 bg-white/80 backdrop-blur-sm px-6 sm:px-10 py-10 shadow-sm">
              {/* Decorative inner lines */}
              <div className="pointer-events-none absolute inset-x-6 top-20 h-px bg-gray-200/50" />
              <div className="pointer-events-none absolute inset-x-6 bottom-20 h-px bg-gray-200/40" />

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 sm:gap-8">
                <div className="flex-1 pr-24">
                  {/* Service title */}
                  <h2 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-gray-900 mb-4 sm:mb-6">
                    {service.title}
                  </h2>
                  
                  {/* Separator line */}
                  <div className="w-full h-px bg-gray-200/60 mb-6 sm:mb-8" />
                  
                  {/* Service description */}
                  <p className="text-base sm:text-lg lg:text-xl text-gray-700 leading-relaxed max-w-3xl pb-4">
                    {service.description}
                  </p>
                  
                  {/* Service items list */}
                  <div className="flex flex-col gap-3 text-lg lg:text-xl text-gray-600">
                    {service.items.map((item, itemIndex) => (
                      <div key={`item-${index}-${itemIndex}`}>
                        <h3 className="flex items-center">
                          <span className="mr-8 text-sm text-gray-400 font-mono">
                            0{itemIndex + 1}
                          </span>
                          <span className="font-medium">{item.title}</span>
                        </h3>
                        <p className="ml-12 text-sm text-gray-500">{item.description}</p>
                        {/* Divider line (except for last item) */}
                        {itemIndex < service.items.length - 1 && (
                          <div className="w-full h-px my-3 bg-gray-100" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Button */}
                <button 
                  className="group w-12 h-12 sm:w-16 sm:h-16 bg-gray-900 rounded-full flex items-center justify-center hover:bg-gray-700 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2 absolute right-6 top-1/2 -translate-y-1/2"
                  aria-label={`Learn more about ${service.title}`}
                  tabIndex={0}
                >
                  <svg className="w-5 h-5 sm:w-6 sm:h-6 text-white group-hover:rotate-45 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 17L17 7M17 7H7M17 7V17" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </section>
  );
};

export default Services;
