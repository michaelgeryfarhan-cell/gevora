import { getCurrentAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";
import { AdminsManager } from "@/components/admin/admins-manager";
export default async function AdminsPage() {
  const admin = await getCurrentAdmin();
  if (admin?.role !== "owner") redirect("/admin");
  return <AdminsManager />;
}
