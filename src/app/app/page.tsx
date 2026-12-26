import { Dashboard } from "@/components/dashboard";
import { getDashboardData } from "@/lib/app-data";

export const metadata = { title: "Your dashboard", robots: { index: false, follow: false } };

export default async function AppPage() {
  const data = await getDashboardData();
  return <Dashboard data={data} />;
}
