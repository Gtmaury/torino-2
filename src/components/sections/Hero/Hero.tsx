'use client';

import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button/Button';
import { HeroCards } from './HeroCards';
import styles from './Hero.module.css';

export function Hero() {
  const trackRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const videoRefA = useRef<HTMLVideoElement>(null);
  const videoRefB = useRef<HTMLVideoElement>(null);

  const targetProgress = useRef(0);
  const animatedProgress = useRef(0);
  const isCrossfading = useRef(false);
  const currentActive = useRef<'A' | 'B'>('A');

  useEffect(() => {
    const videoA = videoRefA.current;
    const videoB = videoRefB.current;
    if (!videoA || !videoB) return;

    // Explicitly set muted to ensure autoplay is allowed by all browsers
    videoA.muted = true;
    videoB.muted = true;

    // Start video A playing initially
    videoA.play().catch(() => {});

    const handleScroll = () => {
      if (!trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const scrollTop = -rect.top;
      const scrollDistance = rect.height - window.innerHeight;

      if (scrollDistance <= 0) return;

      const progress = Math.max(0, Math.min(1, scrollTop / scrollDistance));
      targetProgress.current = progress;
    };

    // Initialize position and scroll events
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    let rafId: number;
    const animate = () => {
      // Smoother lerp interpolation
      animatedProgress.current += (targetProgress.current - animatedProgress.current) * 0.08;

      // Map progress values smoothly over the entire scroll range (0.0 to 1.0)
      const transformProgress = animatedProgress.current;
      const overlayOpacity = Math.max(0, 1 - transformProgress);
      const objectY = animatedProgress.current; // Panning from 0 (top) to 1 (bottom)

      if (stickyRef.current) {
        stickyRef.current.style.setProperty('--video-transform-progress', transformProgress.toString());
        stickyRef.current.style.setProperty('--video-overlay-opacity', overlayOpacity.toString());
        stickyRef.current.style.setProperty('--video-object-y', objectY.toString());
      }

      // Seamless crossfade loop logic
      const activeEl = currentActive.current === 'A' ? videoA : videoB;
      const inactiveEl = currentActive.current === 'A' ? videoB : videoA;

      // Ensure active element is playing
      if (activeEl.paused) {
        activeEl.play().catch(() => {});
      }

      if (activeEl.duration && !isCrossfading.current) {
        const crossfadeTriggerTime = activeEl.duration - 1.5; // Trigger 1.5s before end
        if (activeEl.currentTime >= crossfadeTriggerTime) {
          isCrossfading.current = true;

          // Prepare and play the inactive video from the start
          inactiveEl.currentTime = 0;
          inactiveEl.play().catch(() => {});

          // Swap active roles immediately and toggle classes synchronously for robust animation
          currentActive.current = currentActive.current === 'A' ? 'B' : 'A';
          activeEl.classList.remove(styles.activeVideo);
          inactiveEl.classList.add(styles.activeVideo);

          // Wait for transition (1.5s) to complete, then pause the old active video
          setTimeout(() => {
            activeEl.pause();
            activeEl.currentTime = 0;
            isCrossfading.current = false;
          }, 1500);
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section id="inicio" ref={trackRef} className={styles.scrollContainer} aria-labelledby="hero-title">
      <div ref={stickyRef} className={styles.stickyWrapper}>
        {/* Background Video wrapper with animated layout and seamless crossfading */}
        <div className={styles.videoWrapper}>
          <video
            ref={videoRefA}
            className={`${styles.bgVideo} ${styles.activeVideo}`}
            loop
            muted
            playsInline
            preload="auto"
          >
            <source src="/videos/cafe-cayendo.mp4" type="video/mp4" />
          </video>
          <video
            ref={videoRefB}
            className={styles.bgVideo}
            loop
            muted
            playsInline
            preload="auto"
          >
            <source src="/videos/cafe-cayendo.mp4" type="video/mp4" />
          </video>
          <div className={styles.videoOverlay} />
        </div>

        {/* Global overlay for layout contrast */}
        <div className={styles.globalOverlay} />

        {/* Content */}
        <div className={`container ${styles.content}`}>
          <p className={styles.eyebrow}>Academia de Baristas</p>

          <h1 className={styles.title} id="hero-title">
            El arte del<br />
            <em className={styles.gold}>espresso</em> italiano
          </h1>

          <p className={styles.subtitle}>
            Formación profesional con protocolo INEI y SCA<br />
            en el corazón de una experiencia auténtica.
          </p>

          <div className={styles.ctas}>
            <Button href="#cursos" size="lg" id="hero-cta-cursos">
              Conoce nuestros cursos
            </Button>
            <button className={styles.videoBtn} id="btn-video" aria-label="Ver vídeo de la academia">
              <span className={styles.playBtn} aria-hidden="true">
                <span className={styles.playIcon} />
              </span>
              <span className={styles.videoBtnText}>
                <strong>Ver vídeo</strong>
                <span>Conoce la academia</span>
              </span>
            </button>
          </div>

          {/* Value cards - part of the main container flow */}
          <HeroCards />
        </div>
      </div>
    </section>
  );
}
