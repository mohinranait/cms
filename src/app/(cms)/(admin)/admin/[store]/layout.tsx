import { Suspense } from "react";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { EmailVerificationNotice } from "@/components/layout/email-verification-notice";
import { Sidebar, SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { listStoresForUser, requireStore } from "@/features/stores/server/queries";

export default function StoreLayout({ children, params }: LayoutProps<"/admin/[store]">) {
  return (
    <SidebarProvider>
      <Suspense fallback={<Sidebar collapsible="icon" />}>
        <StoreSidebar params={params} />
      </Suspense>
      <SidebarInset className="min-w-0">
        <EmailVerificationNotice />
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}

async function StoreSidebar({ params }: Pick<LayoutProps<"/admin/[store]">, "params">) {
  const { store: slug } = await params;
  const { user, store } = await requireStore(slug);
  const stores = await listStoresForUser(user.id);
  return <AdminSidebar store={store} stores={stores} user={user} />;
}
