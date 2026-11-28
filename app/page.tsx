import { getPortfolioData } from "@/lib/portfolio";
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

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getPortfolioData();
  return (
    <main className="site-shell">
      <GsapScrollEffects />
      <SiteHeader siteName={data.settings.site_name} />
      <Hero settings={data.settings} />
      <About settings={data.settings} />
      <Skills skills={data.skills} />
      <Projects projects={data.projects} />
      <Services />
      <Contact settings={data.settings} />
      <SiteFooter settings={data.settings} />
      <AutoChatbot settings={data.settings} />
    </main>
  );
}
