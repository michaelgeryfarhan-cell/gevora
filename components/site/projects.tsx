"use client";

import { motion } from "motion/react";
import { Github } from "lucide-react";
import type { Project, PublicContent } from "@/lib/types";
import { SectionHeading } from "./section-heading";
import { ProjectPreview } from "./project-preview";
import { useExperience } from "./experience-provider";

export function Projects({ projects, content }: { projects: Project[]; content: PublicContent["projects"] }) {
  const { t, locale } = useExperience();
  const sortedProjects = [...projects].sort((a, b) => Number(b.featured) - Number(a.featured) || a.display_order - b.display_order);

  return (
    <section className="projects-section section-container" id="projects">
      <SectionHeading
        eyebrow={content.eyebrow[locale]}
        title={content.title[locale]}
        description={content.description[locale]}
      />
      {sortedProjects.length > 0 ? (
        <div className="projects-grid">
          {sortedProjects.map((project, index) => {
            const isPersonal = /personal|latihan|concept|konsep/i.test(project.category);
            return (
              <motion.article
                className="project-card"
                key={project.id}
                initial={{ opacity: 0, y: 34, scale: 0.975 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: .14 }}
                transition={{ delay: (index % 2) * .09, type: "spring", stiffness: 135, damping: 18 }}
                whileHover={{ y: -8, rotateX: 1.2, rotateY: index % 2 === 0 ? -1 : 1, scale: 1.008 }}
                whileTap={{ scale: 0.99 }}
                style={{ transformPerspective: 1100, transformStyle: "preserve-3d" }}
              >
                <ProjectPreview project={project} />
                <div className="project-card-body">
                  <div className="project-meta">
                    <span>{locale === "en" ? project.category_en || project.category : project.category}</span>
                    {isPersonal ? <span className="project-type-pill">{locale === "en" ? "PERSONAL PROJECT" : "PROYEK PERSONAL"}</span> : project.featured ? <span className="featured-pill">{locale === "en" ? "FEATURED" : "SOROTAN"}</span> : null}
                  </div>
                  <h3>{locale === "en" ? project.title_en || project.title : project.title}</h3>
                  <p>{locale === "en" ? project.description_en || project.description : project.description}</p>
                  {(project.repo_url || project.project_url) ? (
                    <div className="project-actions">
                      {project.repo_url ? <a href={project.repo_url} className="project-button project-button-muted" target="_blank" rel="noreferrer"><Github size={13} /> {locale === "en" ? "Source code" : "Kode"}</a> : null}
                      {project.project_url ? <a href={project.project_url} className="project-button project-button-primary" target="_blank" rel="noreferrer">{locale === "en" ? "Live preview" : "Lihat demo"}</a> : null}
                    </div>
                  ) : (
                    <div className="project-no-link">{locale === "en" ? "Project details available on request" : "Detail proyek dapat dibahas saat konsultasi"}</div>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      ) : (
        <div className="projects-empty">
          <p>{locale === "en" ? "The project showcase is being prepared." : "Showcase proyek sedang disiapkan."}</p>
          <a href="/chat">{locale === "en" ? "Discuss a project together" : "Diskusikan proyek bersama"}</a>
        </div>
      )}
      <div className="projects-bottom"><a href="/chat" className="button-primary">{t("startProject")}</a></div>
    </section>
  );
}
