import { signInAction } from "@/lib/auth/actions";
import { AuthForm } from "@/components/auth-form";

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const query = await searchParams;
  return <AuthForm mode="sign-in" action={signInAction} callbackError={query.error === "callback"} />;
}
