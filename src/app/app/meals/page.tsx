import { MealHistory } from "@/components/meal-history";
import { getAppUser } from "@/lib/app-data";

export const metadata = { title: "Meal history", robots: { index: false, follow: false } };

export default async function MealsPage() {
  const user = await getAppUser();
  return <MealHistory signedIn={Boolean(user)} name={user?.name} email={user?.email} />;
}
