import { ServicesManager } from "@/components/admin/services-manager";
import { getAdminContext } from "@/server/admin-context";
import { getAdminCatalog } from "@/server/admin-data";

export const metadata = { title: "Servizi" };

export default async function ServicesAdminPage() {
  await getAdminContext();
  return <ServicesManager catalog={await getAdminCatalog()} />;
}
