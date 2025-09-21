import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

const Hero: React.FC = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '50%']);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="relative min-h-screen overflow-hidden pt-24" ref={heroRef}>
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-gray-50 to-white"></div>
      
      {/* Content Container */}
      <div className="border-y border-gray-200 relative">
        <div className="max-w-[1520px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:px-12 px-5 pt-16 pb-12 flex flex-col sm:flex-row justify-between items-start md:gap-9 gap-8">
            
            {/* Left Side - Main Content */}
            <div className="flex flex-col w-full grow items-start md:gap-6 gap-5 max-w-[670px] pr-1">
              
              {/* Notification Banner */}
              <motion.div 
                className="relative overflow-hidden flex items-center gap-1 py-1 px-2 rounded-full bg-yellow-100 border border-yellow-200" 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" className="animate-spin w-3 h-3 md:w-4 md:h-4">
                  <path d="M8.84166 0H7.15745V2.18947L7.7635 7.4356L4.48689 3.29601L2.9387 1.74781L1.74778 2.93873L3.29597 4.48692L7.44265 7.76915L2.18947 7.15787H0V8.84208H2.18947L7.44278 8.23078L3.29578 11.5133L1.74759 13.0615L2.93851 14.2524L4.4867 12.7042L7.76868 8.55781L7.15745 13.8105V16H8.84166V13.8105L8.23126 8.56486L11.5133 12.7042L13.0615 14.2524L14.2524 13.0615L12.7042 11.5133L8.57189 8.23689L13.8105 8.84208H16V7.15787H13.8105L8.57202 7.76304L12.704 4.48686L14.2522 2.93866L13.0613 1.74775L11.5131 3.29594L8.23642 7.42857L8.84166 2.18947V0Z" fill="#272727"></path>
                </svg>
                <p className="font-medium md:text-sm text-xs leading-4 md:5 text-gray-800 pl-1">10 founders booked a call this week!</p>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M10.7807 7.33312L7.20468 3.75712L8.14735 2.81445L13.3327 7.99979L8.14735 13.1851L7.20468 12.2425L10.7807 8.66645H2.66602V7.33312H10.7807Z" fill="#272727"></path>
                </svg>
              </motion.div>
              
              {/* Main Headline */}
              <div className="lg:max-w-[550px] max-w-[300px]">
                <motion.h1 
                  className="text-4xl md:text-6xl lg:text-7xl font-bold leading-tight tracking-tight text-gray-900"
                  style={{ y, opacity }}
                >
                  We don’t just  <span className="text-gray-500">build websites</span> We build digital<span className="text-gray-400"> legacies</span>
                </motion.h1>
              </div>
              
              {/* Description */}
              <motion.p 
                className="text-gray-700 max-w-[540px] text-lg md:text-xl leading-relaxed"
                style={{ y, opacity }}
              >
                At Webora, we fuse design, code, and strategy to create unforgettable online experiences that drive results and spark engagement.
              </motion.p>
              
              {/* CTA Buttons */}
              <motion.div 
                className="flex gap-3"
                style={{ y, opacity }}
              >
                <button 
                  onClick={() => scrollToSection('contact')}
                  className="rounded-full text-lg font-medium text-white py-3 lg:py-4 px-6 bg-gray-900 group cursor-pointer shadow-lg hover:bg-gray-800 transition-all duration-300"
                >
                  <div className="lg:h-6 h-5 overflow-hidden relative">
                    <p className="animate-slideDown group-hover:animate-slideUp">Get Started</p>
                    <p className="animate-slideDown group-hover:animate-slideUp">Get Started</p>
                  </div>
                </button>
                <button 
                  onClick={() => scrollToSection('contact')}
                  className="rounded-full font-medium text-gray-900 text-lg py-3 lg:py-4 px-5 bg-gray-100 group cursor-pointer hover:bg-gray-200 transition-all duration-300"
                >
                  <div className="lg:h-6 h-5 overflow-hidden relative">
                    <p className="animate-slideDown group-hover:animate-slideUp">View Pricing</p>
                    <p className="animate-slideDown group-hover:animate-slideUp">View Pricing</p>
                  </div>
                </button>
              </motion.div>
            </div>
            
            {/* Right Side - Video Background */}
            <div className="max-w-[560px] w-full grow lg:h-[410px] relative">
              <video muted playsInline className="w-full md:h-auto relative rounded-2xl shadow-2xl" style={{objectFit: 'cover'}}>
                <source src="https://cdn.prod.website-files.com/66fa53d02ce68041b486bfa6%2F67516598468e03952b828432_Big%20Video-transcode.mp4" type="video/mp4"/>
              </video>
            </div>
          </div>
          
          {/* Decorative Circles */}
          <div className="absolute w-2 h-2 bg-gray-300 rounded-full left-[-4px] bottom-[-5px]"></div>
          <div className="absolute w-2 h-2 bg-gray-300 rounded-full right-[-4px] bottom-[-5px]"></div>
          <div className="absolute w-2 h-2 bg-gray-300 rounded-full top-[-4px] left-[-4px]"></div>
          <div className="absolute w-2 h-2 bg-gray-300 rounded-full right-[-4px] top-[-5px]"></div>
        </div>
      </div>
      
      {/* Trusted By Section */}
      <div className="pb-6 lg:pb-0 border-b border-gray-200">
        <div className="lg:border-b border-t border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-base leading-5 uppercase text-center text-gray-500 py-6">Trusted by 120+ high-growth startups</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
