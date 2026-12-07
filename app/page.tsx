import type { CSSProperties } from "react";
import { getPortfolioData } from "@/lib/portfolio";
import { fontStack } from "@/lib/public-content";
import { SiteHeader } from "@/components/site/site-header";
import { Hero } from "@/components/site/hero";
import { About } from "@/components/site/about";
import { Skills } from "@/components/site/skills";
import { Projects } from "@/components/site/projects";
import { Contact } from "@/components/site/contact";
import { SiteFooter } from "@/components/site/site-footer";
import { Services } from "@/components/site/services";
import { GsapScrollEffects } from "@/components/site/gsap-scroll-effects";
import { AutoChatbot } from "@/components/site/auto-chatbot";
import { WorkProcess } from "@/components/site/work-process";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPortfolioData();
  const style = {
    "--site-font-body": fontStack(data.settings.public_content.typography.bodyFont),
    "--site-font-heading": fontStack(data.settings.public_content.typography.headingFont),
  } as CSSProperties;

  return (
    <main className="site-shell" style={style}>
      <GsapScrollEffects />
      <SiteHeader siteName={data.settings.site_name} primaryCta={data.settings.public_content.hero.primaryCta} />
      <Hero settings={data.settings} />
      <Projects projects={data.projects} content={data.settings.public_content.projects} />
      <Services content={data.settings.public_content.services} />
      <WorkProcess content={data.settings.public_content.process} />
      <About settings={data.settings} />
      <Skills skills={data.skills} content={data.settings.public_content.skills} />
      <Contact settings={data.settings} content={data.settings.public_content.contact} />
      <SiteFooter settings={data.settings} />
      <AutoChatbot settings={data.settings} />
    </main>
  );
}
