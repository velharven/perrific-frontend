import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Navbar from '@/components/landing/Navbar';
import Hero from '@/components/landing/Hero';
import OrangeWave from '@/components/landing/OrangeWave';
import SolutionSection from '@/components/landing/SolutionSection';
import ComparisonSection from '@/components/landing/ComparisonSection';
import HowItWorks from '@/components/landing/HowItWorks';
import PersonaSection from '@/components/landing/PersonaSection';
import CTASection from '@/components/landing/CTASection';
import Footer from '@/components/landing/Footer';

const DEFAULT_NAVBAR_HEIGHT_PX = 64;

export default function LandingPage() {
  const [showBrandTitle, setShowBrandTitle] = useState(false);
  const [navbarHeight, setNavbarHeight] = useState(DEFAULT_NAVBAR_HEIGHT_PX);
  const navbarRef = useRef<HTMLElement>(null);
  const heroWordmarkRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const header = navbarRef.current;
    if (!header) return;

    const updateHeight = () => {
      const measured = header.offsetHeight;
      if (measured > 0) {
        setNavbarHeight(measured);
      }
    };

    updateHeight();
    if (typeof ResizeObserver === 'undefined') return;

    const resizeObserver = new ResizeObserver(updateHeight);
    resizeObserver.observe(header);
    return () => resizeObserver.disconnect();
  }, []);

  useEffect(() => {
    const target = heroWordmarkRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const latest = entries[entries.length - 1];
        if (!latest) return;
        setShowBrandTitle(!latest.isIntersecting && latest.boundingClientRect.top <= navbarHeight);
      },
      {
        rootMargin: `-${navbarHeight}px 0px 0px 0px`,
        threshold: 0,
      }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [navbarHeight]);

  return (
    <div className="min-h-screen bg-white font-manrope">
      <Navbar headerRef={navbarRef} showBrandTitle={showBrandTitle} />
      <main className="contents">
        <Hero wordmarkRef={heroWordmarkRef} />
        <OrangeWave
          variant="hero"
          className="sticky z-30 -mt-px animate-hero-wave-enter"
          style={{ top: `${Math.max(0, navbarHeight - 1)}px` }}
        />
        <SolutionSection />
        <ComparisonSection />
        <HowItWorks />
        <PersonaSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}
