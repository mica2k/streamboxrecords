import { useEffect } from 'react';

export const useScrollReveal = () => {
  useEffect(() => {
    const observed = new WeakSet<Element>();

    const setStaggerDelays = () => {
      const elements = document.querySelectorAll('[data-reveal]');
      const sectionMap = new Map<Element, Element[]>();

      elements.forEach((el) => {
        const section = el.closest('section, footer') || el.parentElement;
        if (!section) return;
        if (!sectionMap.has(section)) sectionMap.set(section, []);
        sectionMap.get(section)!.push(el);
      });

      sectionMap.forEach((children) => {
        children.forEach((el, i) => {
          (el as HTMLElement).style.transitionDelay = `${Math.min(i, 5) * 120}ms`;
        });
      });
    };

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

    const revealIfAlreadyVisible = (el: HTMLElement) => {
      const rect = el.getBoundingClientRect();
      const visible = rect.top < window.innerHeight * 0.92 && rect.bottom > 0;
      if (visible) {
        el.classList.add('revealed');
        observer.unobserve(el);
      }
    };

    const observeElement = (el: Element) => {
      if (observed.has(el)) return;
      observed.add(el);

      const element = el as HTMLElement;
      element.style.willChange = 'transform, opacity';
      observer.observe(el);
      revealIfAlreadyVisible(element);
    };

    const scanRevealElements = (root: ParentNode = document) => {
      root.querySelectorAll('[data-reveal]').forEach(observeElement);
    };

    setStaggerDelays();
    scanRevealElements();

    const mutationObserver = new MutationObserver((mutations) => {
      let hasNewRevealElements = false;

      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;

          if (node.matches('[data-reveal]')) {
            observeElement(node);
            hasNewRevealElements = true;
          }

          if (node.querySelector('[data-reveal]')) {
            scanRevealElements(node);
            hasNewRevealElements = true;
          }
        });
      });

      if (hasNewRevealElements) {
        setStaggerDelays();
      }
    });

    mutationObserver.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutationObserver.disconnect();
    };
  }, []);
};
