import { SignIn } from "@clerk/nextjs";
import Logo from "@/components/Logo";

export default function SignInPage() {
  return (
    <main className="auth-page">
      <div className="auth-stack">
        <Logo />
        <SignIn forceRedirectUrl="/dashboard" />
      </div>
    </main>
  );
}
