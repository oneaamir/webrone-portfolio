import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

const CTA: React.FC = () => {
  const scrollToContact = () => {
    const element = document.getElementById('contact');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-4xl lg:text-5xl font-bold mb-6">
            Ready to Start Your Project?
          </h2>
          <p className="text-gray-300 max-w-2xl mx-auto mb-8">
            Let's work together to bring your vision to life and create something extraordinary.
          </p>
          <button 
            onClick={scrollToContact}
            className="inline-flex items-center gap-2 mx-auto bg-white text-gray-900 px-8 py-4 rounded-full font-medium hover:bg-gray-100 transition-colors duration-200"
          >
            <span>Get Started Today</span>
            <ArrowUpRight className="w-5 h-5" />
          </button>
        </motion.div>
      </div>
    </section>
  );
};

export default CTA;
