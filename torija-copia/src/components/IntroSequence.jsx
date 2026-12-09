import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function IntroSequence() {
  const root = useRef(null);
  const videoRef = useRef(null);

  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const video = videoRef.current;

    // Scrubbing currentTime on every scroll tick floods the decoder (h264 has
    // to walk back to the nearest keyframe on each seek) and the video reads
    // as a black flicker. Instead we record where scroll *wants* the video to
    // be, and only hand the decoder a new seek once the previous one lands.
    // We also ease our way toward that target rather than snapping straight
    // to it — raw scroll deltas are jerky (trackpad micro-steps, wheel
    // ticks), and feeding those directly into currentTime is what read as
    // "trembling". Easing turns it into a smooth glide.
    let targetTime = 0;
    let displayTime = 0;
    let raf = null;
    const applyFrame = () => {
      if (video && video.duration) {
        displayTime += (targetTime - displayTime) * 0.18;
        if (Math.abs(displayTime - targetTime) < 0.004) displayTime = targetTime;
        if (!video.seeking && Math.abs(video.currentTime - displayTime) > 0.02) {
          video.currentTime = displayTime;
        }
      }
      raf = requestAnimationFrame(applyFrame);
    };
    raf = requestAnimationFrame(applyFrame);

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: '+=320%',
          scrub: reduce ? false : 0.6,
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (video && video.duration) targetTime = self.progress * video.duration;
          },
          onLeave: () => window.dispatchEvent(new Event('intro:done')),
          onEnterBack: () => window.dispatchEvent(new Event('intro:undone')),
        },
      });

      if (!reduce) {
        tl.to('.intro-line-1', { opacity: 1, duration: 0.12 }, 0.04)
          .to('.intro-scroll-hint', { opacity: 0, duration: 0.08 }, 0.05)
          .to('.intro-line-1', { opacity: 0, duration: 0.1 }, 0.22)
          .to('.intro-line-2', { opacity: 1, duration: 0.12 }, 0.42)
          .to('.intro-line-2', { opacity: 0, duration: 0.1 }, 0.58)
          .to('.intro-line-3', { opacity: 1, duration: 0.14 }, 0.78)
          .to('.intro-line-3', { opacity: 0, y: -14, duration: 0.1 }, 0.94);
      } else {
        gsap.set('.intro-line-3', { opacity: 1 });
      }
    }, root);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      ctx.revert();
    };
  }, []);

  const handleLoadedMetadata = (e) => {
    e.currentTarget.pause();
    e.currentTarget.currentTime = 0;
  };

  return (
    <section className="intro-pin" ref={root}>
      <div className="intro-stage">
        <video
          ref={videoRef}
          className="intro-layer intro-video"
          src="/video/banner.mp4"
          muted
          playsInline
          autoPlay
          preload="auto"
          onLoadedMetadata={handleLoadedMetadata}
        />
        <div className="intro-scrim" />
        <div className="intro-edge-blur" aria-hidden="true" />
        <div className="intro-copy">
          <p className="intro-line intro-line-1">Esta puede ser tu pr&oacute;xima casa.</p>
          <p className="intro-line intro-line-2">Cruz&aacute; la puerta.</p>
          <p className="intro-line intro-line-3">Este es tu nuevo hogar.</p>
        </div>
        <span className="intro-scroll-hint">Scrolle&aacute;</span>
      </div>
    </section>
  );
}
