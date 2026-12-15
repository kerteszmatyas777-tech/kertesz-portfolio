"use client";

import ProjectCard from "./ProjectCard";
import { publishedProjects as projects } from "../data/projects";
import { useLanguage } from "../context/LanguageContext";
import { translations } from "../data/translations";
import { useEffect, useRef, useState } from "react";
import FadeIn from "./FadeIn";
import { motion, useReducedMotion } from "framer-motion";

export default function Projects() {
  const { language } = useLanguage();
  const t = translations[language];
  const carouselRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isSliderPaused, setIsSliderPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const scrollToProject = (index: number) => {
    const carousel = carouselRef.current;

    if (!carousel) return;

    const slides = Array.from(
      carousel.querySelectorAll<HTMLElement>("[data-project-slide]")
    );
    const target = slides[index];

    if (!target) return;

    carousel.scrollTo({
      left: target.offsetLeft - (carousel.clientWidth - target.clientWidth) / 2,
      behavior: "smooth",
    });
  };

  const handleCarouselScroll = () => {
    const carousel = carouselRef.current;

    if (!carousel) return;

    const slides = Array.from(
      carousel.querySelectorAll<HTMLElement>("[data-project-slide]")
    );
    const carouselCenter = carousel.scrollLeft + carousel.clientWidth / 2;
    const closestIndex = slides.reduce((closest, slide, index) => {
      const slideCenter = slide.offsetLeft + slide.clientWidth / 2;
      const closestCenter =
        slides[closest].offsetLeft + slides[closest].clientWidth / 2;

      return Math.abs(slideCenter - carouselCenter) <
        Math.abs(closestCenter - carouselCenter)
        ? index
        : closest;
    }, 0);

    setActiveIndex(closestIndex);
  };

  const activeProject = projects[activeIndex];
  const previousProject = projects[(activeIndex - 1 + projects.length) % projects.length];
  const nextProject = projects[(activeIndex + 1) % projects.length];

  const goToProject = (index: number) => {
    const nextIndex = (index + projects.length) % projects.length;
    setActiveIndex(nextIndex);
    scrollToProject(nextIndex);
  };

  useEffect(() => {
    if (isSliderPaused || prefersReducedMotion) return;

    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % projects.length);
    }, 5500);

    return () => window.clearInterval(interval);
  }, [isSliderPaused, prefersReducedMotion]);

  return (
    <section
      id="work"
      className="mx-auto max-w-[1600px] px-6 pt-28 pb-20 lg:px-24 lg:pt-40 lg:pb-28"
    >
      {/* Heading */}

      <FadeIn>
        <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-500">
          {t.projects.eyebrow}
        </p>

        <h2 className="mt-5 text-5xl font-bold leading-[0.95] tracking-[-0.04em] text-[var(--primary)] md:text-6xl">
          {t.projects.title}
        </h2>
      </FadeIn>

      {/* Mobile */}

      <div
        ref={carouselRef}
        onScroll={handleCarouselScroll}
        className="-mx-6 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[10vw] pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:hidden"
      >
        {projects.map((project) => (
          <ProjectCard
            key={project.slug}
            title={project.title}
            category={project.categoryLabel?.[language] ?? t.projects.categories[project.categoryKey]}
            image={project.image}
            slug={project.slug}
            viewProject={t.projects.viewProject}
            mobile
          />
        ))}
      </div>

      <div className="mt-6 flex items-center justify-center gap-5 lg:hidden">
        <button
          type="button"
          onClick={() => scrollToProject(activeIndex - 1)}
          disabled={activeIndex === 0}
          aria-label={t.projects.previousProject}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--primary)]/20 text-lg text-[var(--primary)] transition hover:bg-[var(--primary)] hover:text-white disabled:pointer-events-none disabled:opacity-30"
        >
          <span aria-hidden="true">←</span>
        </button>

        <div className="flex items-center gap-2" aria-label={t.projects.projectPagination}>
          {projects.map((project, index) => (
            <button
              key={project.slug}
              type="button"
              onClick={() => scrollToProject(index)}
              aria-label={`${t.projects.goToProject} ${index + 1}`}
              aria-current={index === activeIndex ? "true" : undefined}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === activeIndex
                  ? "w-6 bg-[var(--primary)]"
                  : "w-2 bg-[var(--primary)]/25 hover:bg-[var(--primary)]/50"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollToProject(activeIndex + 1)}
          disabled={activeIndex === projects.length - 1}
          aria-label={t.projects.nextProject}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--primary)]/20 text-lg text-[var(--primary)] transition hover:bg-[var(--primary)] hover:text-white disabled:pointer-events-none disabled:opacity-30"
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>

      {/* Desktop 3D project slider */}
      <div
        className="mt-16 hidden lg:block"
        onMouseEnter={() => setIsSliderPaused(true)}
        onMouseLeave={() => setIsSliderPaused(false)}
        onFocusCapture={() => setIsSliderPaused(true)}
        onBlurCapture={() => setIsSliderPaused(false)}
      >
        <div className="relative mx-auto h-[min(54vw,800px)] min-h-[560px] max-w-[1360px] [perspective:1500px]">
          {[
            { project: previousProject, position: "left" as const },
            { project: nextProject, position: "right" as const },
          ].map(({ project, position }) => {
            const previewIndex = position === "left"
              ? (activeIndex - 1 + projects.length) % projects.length
              : (activeIndex + 1) % projects.length;

            return (
            <motion.div
              key={`${position}-${project.slug}`}
              className={`absolute top-4 h-[calc(100%-2rem)] w-[70%] ${position === "left" ? "left-0 origin-right" : "right-0 origin-left"}`}
              initial={false}
              animate={{
                x: position === "left" ? "-16%" : "16%",
                scale: 0.8,
                rotateY: position === "left" ? 20 : -20,
                opacity: 0.76,
                z: -130,
              }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="h-full overflow-hidden rounded-[12px] brightness-[0.62] shadow-[0_24px_70px_rgba(17,59,142,0.22)]">
                <ProjectCard
                  title={project.title}
                  category={project.categoryLabel?.[language] ?? t.projects.categories[project.categoryKey]}
                  image={project.image}
                  slug={project.slug}
                  viewProject={t.projects.viewProject}
                  onPreviewClick={() => goToProject(previewIndex)}
                />
              </div>
            </motion.div>
            );
          })}

          <motion.div
            key={activeProject.slug}
            className="absolute left-1/2 top-0 z-10 h-full w-[72%] [transform-style:preserve-3d]"
            initial={{ opacity: 0, scale: 0.95, rotateY: -8, z: -50 }}
            animate={{ opacity: 1, x: "-50%", scale: 1, rotateY: 0, z: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <ProjectCard
              title={activeProject.title}
              category={activeProject.categoryLabel?.[language] ?? t.projects.categories[activeProject.categoryKey]}
              image={activeProject.image}
              slug={activeProject.slug}
              viewProject={t.projects.viewProject}
            />
          </motion.div>
        </div>

        <div className="mx-auto mt-3 flex max-w-[1360px] items-center justify-between px-8">
          <p className="min-w-20 text-xs font-semibold tracking-[0.2em] text-slate-400" aria-live="polite">
            {String(activeIndex + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
          </p>

          <div className="flex items-center gap-3" aria-label={t.projects.projectPagination}>
            {projects.map((project, index) => (
              <button
                key={project.slug}
                type="button"
                onClick={() => goToProject(index)}
                aria-label={`${t.projects.goToProject} ${index + 1}`}
                aria-current={index === activeIndex ? "true" : undefined}
                className={`h-2 rounded-full transition-all duration-300 ${index === activeIndex ? "w-7 bg-[var(--primary)]" : "w-2 bg-[var(--primary)]/25 hover:bg-[var(--primary)]/55"}`}
              />
            ))}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => goToProject(activeIndex - 1)}
              aria-label={t.projects.previousProject}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--primary)]/20 text-xl text-[var(--primary)] transition hover:-translate-y-0.5 hover:bg-[var(--primary)] hover:text-white hover:shadow-lg"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              onClick={() => goToProject(activeIndex + 1)}
              aria-label={t.projects.nextProject}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--primary)]/20 text-xl text-[var(--primary)] transition hover:-translate-y-0.5 hover:bg-[var(--primary)] hover:text-white hover:shadow-lg"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </div>
        <span className="sr-only" aria-live="polite">
          {previousProject.title} — {activeProject.title} — {nextProject.title}
        </span>
      </div>
    </section>
  );
}
