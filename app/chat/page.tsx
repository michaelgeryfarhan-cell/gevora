import { getPortfolioData } from "@/lib/portfolio";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { ProjectChat } from "@/components/site/project-chat";
import { AutoChatbot } from "@/components/site/auto-chatbot";

export const dynamic = "force-dynamic";

export default async function ChatPage() {
  const data = await getPortfolioData();
  return (
    <div className="site-shell chat-shell">
      <SiteHeader siteName={data.settings.site_name} />
      <ProjectChat settings={data.settings} />
      <SiteFooter settings={data.settings} />
      <AutoChatbot settings={data.settings} />
    </div>
  );
}
