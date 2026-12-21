import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Protected admin shell: no session or not in admins -> /admin/login. */
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { email } = await requireAdmin();
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <AdminSidebar email={email} />
      <main id="main" className="min-w-0 flex-1 px-5 py-10 sm:px-10 lg:px-14 lg:py-14">
        {children}
      </main>
    </div>
  );
}
