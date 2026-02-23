import { useEffect } from 'react';

export const useScrollReveal = () => {
  useEffect(() => {
    const elements = document.querySelectorAll('[data-reveal]');

    // Group by closest section and assign stagger delays
    const sectionMap = new Map<Element, Element[]>();
    elements.forEach((el) => {
      const section = el.closest('section, footer') || el.parentElement;
      if (section) {
        if (!sectionMap.has(section)) sectionMap.set(section, []);
        sectionMap.get(section)!.push(el);
      }
    });

    sectionMap.forEach((children) => {
      children.forEach((el, i) => {
        (el as HTMLElement).style.transitionDelay = `${Math.min(i, 5) * 120}ms`;
      });
    });

    // Set will-change before animation
    elements.forEach((el) => {
      (el as HTMLElement).style.willChange = 'transform, opacity';
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
            // Remove will-change after transition to free GPU memory
            setTimeout(() => {
              (entry.target as HTMLElement).style.willChange = 'auto';
            }, 1200);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);
};
