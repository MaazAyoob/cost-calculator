import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from './motionTokens';
import gsap from 'gsap';

export interface ScrollRevealOptions {
  /** Target translation in pixels (default: 8) */
  y?: number;
  /** Duration in seconds (default: 0.48) */
  duration?: number;
  /** Stagger delay across multiple child targets in seconds (default: 0.06) */
  stagger?: number;
  /** Delay before animation begins (default: 0) */
  delay?: number;
  /** Viewport trigger threshold 0-1 (default: 0.08) */
  threshold?: number;
  /** Trigger once on viewport entry when below fold (default: true) */
  once?: boolean;
}

/**
 * useArchitecturalReveal
 *
 * Restrained GSAP scroll-reveal utility:
 * - Plays once when a section enters the viewport (never repeats on scroll up/down)
 * - Strictly complies with `prefers-reduced-motion`
 * - Zero layout shift (opacity & small 6-10px transform only)
 * - Clean teardown on unmount
 */
export function useArchitecturalReveal<T extends HTMLElement = HTMLDivElement>(
  options: ScrollRevealOptions = {}
) {
  const containerRef = useRef<T | null>(null);
  const hasRevealedRef = useRef(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || hasRevealedRef.current) return;

    const yOffset = options.y ?? 8;
    const duration = options.duration ?? 0.48;
    const stagger = options.stagger ?? 0.06;
    const delay = options.delay ?? 0;
    const threshold = options.threshold ?? 0.08;

    const revealTargets = (): HTMLElement[] =>
      el.children.length > 0 ? (Array.from(el.children) as HTMLElement[]) : [el];

    const showInstantly = () => {
      hasRevealedRef.current = true;
      for (const target of revealTargets()) {
        target.style.opacity = '1';
        target.style.transform = 'none';
      }
    };

    // Strict reduced motion check — show instantly with zero translation
    if (prefersReducedMotion()) {
      showInstantly();
      return;
    }

    let ctx: gsap.Context | null = null;
    let observer: IntersectionObserver | null = null;

    const playRevealOnce = () => {
      if (hasRevealedRef.current) return;
      hasRevealedRef.current = true;
      observer?.disconnect();

      ctx = gsap.context(() => {
        gsap.fromTo(
          revealTargets(),
          {
            opacity: 0,
            y: yOffset,
          },
          {
            opacity: 1,
            y: 0,
            duration,
            stagger,
            delay,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
          }
        );
      }, el);
    };

    // If element is already visible in initial viewport or IntersectionObserver unavailable, play immediately
    const rect = el.getBoundingClientRect();
    const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 900;
    if (rect.top <= viewportHeight * 0.94 || typeof IntersectionObserver === 'undefined') {
      playRevealOnce();
    } else {
      // Prepare subtle resting state until section scrolls into view once
      const targets = revealTargets();
      for (const target of targets) {
        target.style.opacity = '0';
        target.style.transform = `translate3d(0, ${yOffset}px, 0)`;
      }

      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            playRevealOnce();
          }
        },
        { threshold, rootMargin: '0px 0px -40px 0px' }
      );
      observer.observe(el);
    }

    return () => {
      observer?.disconnect();
      ctx?.revert();
    };
  }, [options.y, options.duration, options.stagger, options.delay, options.threshold]);

  return containerRef;
}

