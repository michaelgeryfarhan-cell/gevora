import Image from "next/image";
import type { Project } from "@/lib/types";
import { useExperience } from "./experience-provider";

export function ProjectPreview({ project }: { project: Project }) {
  const { locale } = useExperience();

  if (project.cover_image) {
    return (
      <div className="project-preview project-preview-image">
        <Image
          src={project.cover_image}
          alt={`${project.title} project screenshot`}
          fill
          sizes="(max-width: 760px) 100vw, 50vw"
          unoptimized
        />
      </div>
    );
  }

  return (
    <div className="project-preview project-preview-placeholder">
      <div className="project-preview-placeholder-content">
        <span className="project-preview-label">
          {locale === "en" ? project.category_en || project.category : project.category}
        </span>
        <h4>{locale === "en" ? project.title_en || project.title : project.title}</h4>
        <p>
          {locale === "en"
            ? "Project screenshots have not been added yet."
            : "Screenshot proyek belum ditambahkan."}
        </p>
      </div>
    </div>
  );
}
