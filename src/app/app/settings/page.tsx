import { SettingsForm } from "@/components/settings-form";
import { getAppUser } from "@/lib/app-data";

export const metadata = { title: "Settings", robots: { index: false, follow: false } };

export default async function SettingsPage() {
  const user = await getAppUser();
  return <SettingsForm signedIn={Boolean(user)} name={user?.name} email={user?.email} />;
}
