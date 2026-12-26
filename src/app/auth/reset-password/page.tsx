import { resetPasswordAction } from "@/lib/auth/actions";
import { AuthForm } from "@/components/auth-form";

export default function ResetPasswordPage() {
  return <AuthForm mode="reset" action={resetPasswordAction} />;
}
