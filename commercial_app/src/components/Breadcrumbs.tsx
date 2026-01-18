
import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { fromSlug } from '../utils/slugs';

export const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  if (pathnames.length === 0) return null;

  return (
    <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-gray-400 overflow-x-auto whitespace-nowrap">
      <Link to="/" className="hover:text-navy-900 transition-colors">Home</Link>
      
      {pathnames.map((value, index) => {
        const to = `/${pathnames.slice(0, index + 1).join('/')}`;
        const isLast = index === pathnames.length - 1;

        return (
          <React.Fragment key={to}>
            <ChevronRight size={10} />
            {isLast ? (
              <span className="text-navy-900 font-bold">{fromSlug(value)}</span>
            ) : (
              <Link to={to} className="hover:text-navy-900 transition-colors">
                {fromSlug(value)}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
