import type { CSSProperties } from "react";
import { getPortfolioData } from "@/lib/portfolio";
import { fontStack } from "@/lib/public-content";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { ProjectChat } from "@/components/site/project-chat";
import { AutoChatbot } from "@/components/site/auto-chatbot";

export const dynamic = "force-dynamic";

export default async function ChatPage() {
  const data = await getPortfolioData();
  const style = {
    "--site-font-body": fontStack(data.settings.public_content.typography.bodyFont),
    "--site-font-heading": fontStack(data.settings.public_content.typography.headingFont),
  } as CSSProperties;
  return (
    <div className="site-shell chat-shell" style={style}>
      <SiteHeader siteName={data.settings.site_name} primaryCta={data.settings.public_content.hero.primaryCta} />
      <ProjectChat settings={data.settings} services={data.settings.public_content.services.items} />
      <SiteFooter settings={data.settings} />
      <AutoChatbot settings={data.settings} />
    </div>
  );
}
