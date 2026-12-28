import React, { useEffect, useRef, useState } from 'react';

/**
 * Progressive scroll-reveal wrapper.
 * Content remains visible by default if scripts or IntersectionObserver fail.
 * Animates only transform and opacity once per mount.
 */
const ScrollReveal = ({ children, className = '', delay = 0 }) => {
  const ref = useRef(null);
  const [state, setState] = useState('default'); // 'default' | 'pending' | 'visible'

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      setState('visible');
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.95) {
      setState('visible');
      return;
    }

    setState('pending');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setState('visible');
            observer.disconnect();
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);

    const failsafe = setTimeout(() => {
      setState('visible');
    }, 1500);

    return () => {
      observer.disconnect();
      clearTimeout(failsafe);
    };
  }, []);

  const revealClass =
    state === 'pending'
      ? 'wl-reveal wl-reveal-pending'
      : state === 'visible'
      ? 'wl-reveal wl-reveal-visible'
      : 'wl-reveal';

  return (
    <div
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`${revealClass} ${className}`}
    >
      {children}
    </div>
  );
};

export default ScrollReveal;
