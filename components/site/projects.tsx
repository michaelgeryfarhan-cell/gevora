"use client";

import { motion } from "motion/react";
import { ArrowUpRight, ExternalLink, Github } from "lucide-react";
import type { Project } from "@/lib/types";
import { SectionHeading } from "./section-heading";
import { ProjectPreview } from "./project-preview";
import { useExperience } from "./experience-provider";

export function Projects({ projects }: { projects: Project[] }) {
  const { t, locale } = useExperience();
  return (
    <section className="projects-section section-container" id="projects">
      <SectionHeading eyebrow={t("selectedWork")} title={t("projectsTitle")} description={t("projectsDescription")} />
      <div className="projects-grid">
        {projects.map((project, index) => (
          <motion.article
            className="project-card"
            key={project.id}
            initial={{ opacity: 0, y: 34, scale: 0.975 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: .14 }}
            transition={{ delay: (index % 3) * .09, type: "spring", stiffness: 135, damping: 18 }}
            whileHover={{ y: -10, rotateX: 1.8, rotateY: index % 2 === 0 ? -1.5 : 1.5, scale: 1.012 }}
            whileTap={{ scale: 0.99 }}
            style={{ transformPerspective: 1100, transformStyle: "preserve-3d" }}
          >
            <ProjectPreview project={project} index={index} />
            <div className="project-card-body">
              <div className="project-meta"><span>{locale === "en" ? project.category_en || project.category : project.category}</span>{project.featured ? <span className="featured-pill">{locale === "en" ? "FEATURED" : "UNGGULAN"}</span> : null}</div>
              <h3>{locale === "en" ? project.title_en || project.title : project.title}</h3>
              <p>{locale === "en" ? project.description_en || project.description : project.description}</p>
              <div className="project-actions">
                {project.repo_url ? <a href={project.repo_url} className="project-button project-button-muted" target="_blank" rel="noreferrer"><Github size={13} /> {locale === "en" ? "Code" : "Kode"}</a> : null}
                {project.project_url ? <a href={project.project_url} className="project-button project-button-primary" target="_blank" rel="noreferrer">{locale === "en" ? "Live Demo" : "Lihat Demo"} <ExternalLink size={12} /></a> : <span className="project-button project-button-muted">{t("selectedWork")}</span>}
              </div>
            </div>
          </motion.article>
        ))}
      </div>
      <div className="projects-bottom"><a href="/chat" className="button-primary">{t("startProject")} <ArrowUpRight size={15} /></a></div>
    </section>
  );
}
