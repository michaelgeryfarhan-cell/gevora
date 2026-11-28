import Image from "next/image";
import { LayoutDashboard, PanelsTopLeft, Smartphone, Sparkles } from "lucide-react";
import type { Project } from "@/lib/types";

const palette = ["preview-blue", "preview-purple", "preview-amber", "preview-green", "preview-pink", "preview-slate"];

export function ProjectPreview({ project, index }: { project: Project; index: number }) {
  if (project.cover_image) {
    return <div className="project-preview project-preview-image"><Image src={project.cover_image} alt={`${project.title} preview`} fill sizes="(max-width: 760px) 100vw, 33vw" unoptimized /></div>;
  }
  const mode = project.category.toLowerCase().includes("mobile") ? "mobile" : project.category.toLowerCase().includes("dashboard") ? "dashboard" : "web";
  return (
    <div className={`project-preview ${palette[index % palette.length]}`}>
      <div className="preview-browser-bar"><span /><span /><span /><i>{project.title.toLowerCase().replaceAll(" ", "-")}.app</i></div>
      <div className={`preview-mockup ${mode === "mobile" ? "mockup-mobile" : ""}`}>
        {mode === "dashboard" ? <div className="mockup-side" /> : null}
        <div className="mockup-topline"><b /><span /><span /></div>
        <div className="mockup-hero-line"><div /><div /></div>
        <div className="mockup-blocks"><span /><span /><span /></div>
        <div className="mockup-chart"><i /><i /><i /><i /><i /><i /><i /></div>
      </div>
      <span className="preview-type-icon">{mode === "mobile" ? <Smartphone size={18} /> : mode === "dashboard" ? <LayoutDashboard size={18} /> : <PanelsTopLeft size={18} />}</span>
      <span className="preview-spark"><Sparkles size={15} /></span>
    </div>
  );
}
