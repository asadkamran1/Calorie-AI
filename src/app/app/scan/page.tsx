import { AppShell } from "@/components/app-shell";
import { ScanWorkspace } from "@/components/scan-workspace";
import { getAppUser } from "@/lib/app-data";

export const metadata = { title: "Scan a meal", robots: { index: false, follow: false } };

export default async function ScanPage() {
  const user = await getAppUser();
  return <AppShell signedIn={Boolean(user)} name={user?.name} email={user?.email}><ScanWorkspace signedIn={Boolean(user)} /></AppShell>;
}
