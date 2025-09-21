import React from "react";
import { motion } from "framer-motion";

interface HeaderProps {
  className?: string;
}

const Header: React.FC<HeaderProps> = ({ className = "" }) => {
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    // Keep fixed for desktop and mobile but slightly adjust top on small screens
    <header
      className={`fixed top-3 md:top-4 left-0 right-0 z-50 ${className}`}
      aria-label="Primary"
    >
      {/* Outer horizontal padding keeps pill inset from screen edges on small devices */}
      <div className="px-4 sm:px-6">
        <div className="mx-auto w-full max-w-xs sm:max-w-sm md:max-w-4xl">

          {/* The pill container: subtle vertical gradient, rounded-full, border & shadow */}
          <div
            className="rounded-full bg-gradient-to-b from-white via-gray-100 to-gray-200 border border-gray-300
                        shadow-[0_6px_20px_rgba(0,0,0,0.08)]"
          >
            {/* Inner flex: adjust height for mobile vs desktop */}
            <div
              className="flex items-center justify-between px-3 md:px-6
                         h-12 md:h-16 gap-3"
            >
              {/* Logo (left) — kept tappable, size and spacing adapt with breakpoints */}
              <button
                onClick={() => scrollToSection("home")}
                className="flex items-center gap-3 cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-400 rounded"
                aria-label="Go to homepage"
              >
                {/* Left logo area — replicate look with stacked text; swap with image if available */}
                <div className="leading-tight text-gray-900">
                  {/* Slightly smaller on mobile to match the image */}
                  <div className="text-sm md:text-xl font-extrabold tracking-tight">
                    Webora
                 <span className="block text-[4px] md:text-base font-medium -mt-1">
                      -Panther
                    </span>
                  </div>
                </div>
              </button>

              {/* Desktop nav: visible from md and up. Hidden on mobile to mirror the compact pill. */}
              <nav className="hidden md:flex items-center">
                <div className="flex items-center text-sm font-semibold uppercase tracking-[0.18em] text-gray-600">
                  <button
                    onClick={() => scrollToSection("portfolio")}
                    className="px-4 py-2 hover:text-gray-900 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-400 rounded"
                  >
                    Work
                  </button>

                  <div className="w-px h-5 bg-gray-300 mx-1" />

                  <button
                    onClick={() => scrollToSection("services")}
                    className="px-4 py-2 hover:text-gray-900 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-400 rounded"
                  >
                    Services
                  </button>

                  <div className="w-px h-5 bg-gray-300 mx-1" />

                  <button
                    onClick={() => scrollToSection("process")}
                    className="px-4 py-2 hover:text-gray-900 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-400 rounded"
                  >
                    Process
                  </button>

                  <div className="w-px h-5 bg-gray-300 mx-1" />

                  <button
                    onClick={() => scrollToSection("contact")}
                    className="px-4 py-2 hover:text-gray-900 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-gray-400 rounded"
                  >
                    Contact
                  </button>
                </div>
              </nav>

              {/* CTA — visible on all breakpoints; scales down on mobile */}
              <motion.button
                onClick={() => scrollToSection("contact")}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
                aria-label="Book a call"
                className="inline-flex items-center gap-3
                           pl-2 pr-4 md:pl-2 md:pr-5 py-2 rounded-full text-white text-sm md:text-sm font-semibold
                           shadow-[0_10px_24px_rgba(0,0,0,0.25)] ring-1 ring-black/40
                           bg-[linear-gradient(180deg,#4B5563_0%,#111827_100%)]
                           focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-black/40"
              >
                {/* Avatar: slightly smaller on mobile to visually match the image */}
                <img
                  alt="Avatar"
                  src=""
                  className="w-6 h-6 md:w-7 md:h-7 rounded-full border border-white/30 object-cover"
                />
                {/* Hide text on very narrow devices? The image you provided shows text visible.
                    Keep the label but allow it to truncate if space is limited. */}
                <span className="whitespace-nowrap">Book a call</span>
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
