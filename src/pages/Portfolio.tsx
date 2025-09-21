import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';

type Project = {
  id: number;
  title: string;
  image: string;
  caption?: string;
};

const ProjectCard: React.FC<{ project: Project }> = ({ project }) => {
  return (
    <div className="flex-shrink-0 w-[260px] sm:w-[280px] md:w-[300px] lg:w-[320px]">
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
        <img src={project.image} alt={project.title} className="w-full h-[560px] object-cover" />
      </div>
      <div className="mt-2 text-sm text-gray-600">{project.caption || project.title}</div>
    </div>
  );
};

const Portfolio: React.FC = () => {
  // reserved for future filters; currently unused
  // const [activeFilter] = useState('all');
  const railRef = useRef<HTMLDivElement>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [isPointerDown, setIsPointerDown] = useState(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);

  // filters removed for the gallery version

  const projects = useMemo<Project[]>(() => [
    { id: 1, title: 'Portfolio', image: 'https://res.cloudinary.com/dhsfjd3jj/image/upload/v1757139062/6_mjudko.png', caption: 'Where healing meets usability' },
    { id: 2, title: 'Kenko App', image: 'https://res.cloudinary.com/dhsfjd3jj/image/upload/v1757139058/2_zecxav.png', caption: 'Digital care that heals with clarity.' },
    { id: 3, title: 'Kenko App', image: 'https://res.cloudinary.com/dhsfjd3jj/image/upload/v1757139061/1_o24ggh.png', caption: 'Where style meets story' },
    { id: 4, title: 'Kenko App', image: 'https://res.cloudinary.com/dhsfjd3jj/image/upload/v1757139058/2_zecxav.png', caption: 'Built with precision and empathy.' },
    { id: 5, title: 'Travel Planner App', image: 'https://res.cloudinary.com/dhsfjd3jj/image/upload/v1757139064/8_kwyaug.png', caption: 'luxury that speaks in pixels.' },
    { id: 6, title: 'Travel Planner App', image: 'https://res.cloudinary.com/dhsfjd3jj/image/upload/v1757139068/4_ixmp66.png', caption: 'Where fashion finds its digital muse.' },
  ], []);

  // Duplicate list for seamless loop
  const looped = useMemo(() => [...projects, ...projects], [projects]);

  // Auto-scroll logic
  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    let raf = 0;
    const speed = 0.5; // px per frame
    const step = () => {
      if (!isHovering && !isPointerDown) {
        el.scrollLeft += speed;
        const maxScroll = el.scrollWidth - el.clientWidth;
        if (el.scrollLeft >= maxScroll - 1) {
          el.scrollLeft = 0; // loop back
        }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [isHovering, isPointerDown]);

  // Pointer drag to scroll
  const onPointerDown = (e: React.PointerEvent) => {
    if (!railRef.current) return;
    setIsPointerDown(true);
    railRef.current.setPointerCapture(e.pointerId);
    startX.current = e.clientX;
    scrollLeft.current = railRef.current.scrollLeft;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!isPointerDown || !railRef.current) return;
    const dx = e.clientX - startX.current;
    railRef.current.scrollLeft = scrollLeft.current - dx;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    setIsPointerDown(false);
    if (railRef.current) railRef.current.releasePointerCapture(e.pointerId);
  };

  // gallery shows looped projects continuously

  return (
    <section id="portfolio" className="min-h-screen bg-white font-inter pt-24">
      {/* Section header (pixel-precise like image) */}
      <section className="pt-16 pb-10 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm tracking-[0.35em] uppercase text-gray-500 mb-4">Want to see some examples</p>
          <h2 className="text-5xl lg:text-[64px] font-bold leading-tight text-gray-900">Our Project</h2>
          <h3 className="text-4xl lg:text-[48px] font-semibold leading-tight text-gray-400">Showcase</h3>
        </div>
      </section>

      {/* Marquee gallery */}
      <section className="py-10 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            ref={railRef}
            className="relative overflow-x-scroll overflow-y-hidden whitespace-nowrap scrollbar-hide select-none"
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
          >
            <div className="flex gap-6 pr-6">
              {looped.map((p) => (
                <ProjectCard key={`${p.id}-${Math.random()}`} project={p} />
              ))}
            </div>
          </div>
          <div className="mt-6 text-center">
            <a href="#contact" className="inline-flex items-center gap-2 text-gray-900 hover:text-gray-700 font-medium">
              <span>See more projects</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* Additional grid removed as per new continuous gallery design */}
    </section>
  );
};

export default Portfolio;
