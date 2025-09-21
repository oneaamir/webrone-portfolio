import React, { useRef } from 'react';
import Hero from '../components/Hero';
import Clients from '../components/Clients';
// // import CTA from '../components/CTA';
import { useAnimations } from '../hooks/useAnimations';

const Home: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Use custom animations hook
  useAnimations();

  return (
    <section id="home" className="min-h-screen bg-white font-inter" ref={containerRef}>
      <Hero />
      <Clients />
      {/* <CTA /> */}
    </section>
  );
};

export default Home;
