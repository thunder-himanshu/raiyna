import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { SEO } from '../components/SEO';

export const NotFound: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <SEO title="Page Not Found" />
      <h1 className="font-display text-8xl text-gold-500 mb-4 opacity-50">404</h1>
      <h2 className="font-serif text-3xl text-navy-900 mb-4">Page Not Found</h2>
      <p className="text-gray-600 mb-8 max-w-md">
        The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
      </p>
      
      <Link 
        to="/" 
        className="flex items-center gap-2 bg-navy-900 text-white px-8 py-3 rounded-sm uppercase tracking-widest hover:bg-gold-600 transition-colors duration-300"
      >
        <Home size={18} />
        Back to Home
      </Link>
    </div>
  );
};
