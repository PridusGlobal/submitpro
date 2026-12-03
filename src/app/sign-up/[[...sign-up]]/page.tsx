import { SignUp } from "@clerk/nextjs";
import Logo from "@/components/Logo";

export default function SignUpPage() {
  return (
    <main className="auth-page">
      <div className="auth-stack">
        <Logo height={44} />
        <SignUp forceRedirectUrl="/dashboard" />
      </div>
    </main>
  );
}
