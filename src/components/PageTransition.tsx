import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

interface PageTransitionProps {
  children: React.ReactNode;
}

const PageTransition = ({ children }: PageTransitionProps) => {
  const location = useLocation();
  const [key, setKey] = useState(location.pathname);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setKey(location.pathname);
    if (containerRef.current) {
      containerRef.current.classList.remove('page-transition');
      // Force reflow
      void containerRef.current.offsetWidth;
      containerRef.current.classList.add('page-transition');
    }
  }, [location.pathname]);

  return (
    <div ref={containerRef} key={key} className="page-transition">
      {children}
    </div>
  );
};

export default PageTransition;
