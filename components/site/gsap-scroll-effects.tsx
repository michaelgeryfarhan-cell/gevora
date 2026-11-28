"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;

export function GsapScrollEffects() {
  useEffect(() => {
    if (!registered) {
      gsap.registerPlugin(ScrollTrigger);
      registered = true;
    }

    const context = gsap.context(() => {
      const media = gsap.matchMedia();

      media.add("(prefers-reduced-motion: no-preference)", () => {
        // A thin reading-progress line gives the long portfolio a subtle sense of direction.
        gsap.to(".motion-progress__bar", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.25,
          },
        });

        // A single controlled intro timeline keeps the hero choreography coherent.
        const heroItems = gsap.utils.toArray<HTMLElement>("[data-gsap-hero]");
        if (heroItems.length) {
          const intro = gsap.timeline({ delay: 0.12, defaults: { duration: 0.78, ease: "power3.out" } });
          heroItems.forEach((item, index) => {
            intro.fromTo(
              item,
              { autoAlpha: 0, y: index === 1 ? 34 : 22, filter: "blur(7px)" },
              { autoAlpha: 1, y: 0, filter: "blur(0px)", clearProps: "transform,filter" },
              index === 0 ? 0 : "-=0.58",
            );
          });
        }

        // Section titles reveal with a short underline draw as each chapter enters.
        gsap.utils.toArray<HTMLElement>(".section-heading").forEach((heading) => {
          const rule = heading.querySelector<HTMLElement>(".section-heading-rule span");
          if (rule) gsap.set(rule, { scaleX: 0, transformOrigin: "center" });
          gsap.fromTo(
            heading,
            { autoAlpha: 0, y: 24 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.72,
              ease: "power3.out",
              scrollTrigger: {
                trigger: heading,
                start: "top 86%",
                toggleActions: "play none none reverse",
              },
            },
          );
          if (rule) {
            gsap.to(rule, {
              scaleX: 1,
              duration: 0.75,
              ease: "power2.out",
              scrollTrigger: {
                trigger: heading,
                start: "top 84%",
                toggleActions: "play none none reverse",
              },
            });
          }
        });

        // Decorative artwork responds gently to scroll, not with a distracting full-page parallax.
        gsap.to(".hero-character", {
          yPercent: -7,
          rotate: -1.2,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero-section",
            start: "top top",
            end: "bottom top",
            scrub: 0.9,
          },
        });

        gsap.to(".about-character", {
          y: -24,
          ease: "none",
          scrollTrigger: {
            trigger: ".about-section",
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        });

        gsap.to(".about-art-shape", {
          rotation: 15,
          scale: 1.045,
          ease: "none",
          scrollTrigger: {
            trigger: ".about-section",
            start: "top bottom",
            end: "bottom top",
            scrub: 1.2,
          },
        });

      });

      media.add("(prefers-reduced-motion: no-preference) and (min-width: 761px)", () => {
        // A restrained magnetic tilt follows the pointer only on desktop; mobile stays touch-native.
        const visual = document.querySelector<HTMLElement>(".hero-visual");
        const portrait = visual?.querySelector<HTMLElement>(".hero-character");
        let removePointerMotion = () => {};
        if (visual && portrait) {
          const rotateX = gsap.quickTo(portrait, "rotationX", { duration: 0.55, ease: "power3.out" });
          const rotateY = gsap.quickTo(portrait, "rotationY", { duration: 0.65, ease: "power3.out" });
          const onPointerMove = (event: PointerEvent) => {
            const rect = visual.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;
            rotateY(gsap.utils.clamp(-5, 5, x * 10));
            rotateX(gsap.utils.clamp(-3.5, 3.5, y * -7));
          };
          const onPointerLeave = () => { rotateX(0); rotateY(0); };
          visual.addEventListener("pointermove", onPointerMove, { passive: true });
          visual.addEventListener("pointerleave", onPointerLeave, { passive: true });
          removePointerMotion = () => {
            visual.removeEventListener("pointermove", onPointerMove);
            visual.removeEventListener("pointerleave", onPointerLeave);
          };
        }

        gsap.to(".about-art-ring", {
          rotation: -8,
          ease: "none",
          scrollTrigger: {
            trigger: ".about-section",
            start: "top bottom",
            end: "bottom top",
            scrub: 1.4,
          },
        });
        return () => removePointerMotion();
      });

      requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => media.revert();
    });

    return () => context.revert();
  }, []);

  return (
    <div className="motion-progress" aria-hidden="true">
      <span className="motion-progress__bar" />
    </div>
  );
}
