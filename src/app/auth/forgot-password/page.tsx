import { forgotPasswordAction } from "@/lib/auth/actions";
import { AuthForm } from "@/components/auth-form";

export default function ForgotPasswordPage() {
  return <AuthForm mode="forgot" action={forgotPasswordAction} />;
}
