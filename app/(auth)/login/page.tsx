import { Suspense } from "react";
import { redirect } from "next/navigation";

import LoginSkeleton from "@/components/auth/Login-Skeleton";
import { LoginForm } from "@/components/auth/LoginForm";
import { buildNoIndexMetadata } from "@/lib/seo";
import { getSession } from "@/lib/session";

export const metadata = buildNoIndexMetadata({
  title: "Sign In",
  description: "Sign in to your Fashion Shop account.",
  path: "/login",
});

const LoginPageContent = async () => {
  const session = await getSession();

  if (session) {
    redirect("/");
  }

  return <LoginForm />;
};

const Login = () => {
  return (
    <Suspense fallback={<LoginSkeleton />}>
      <LoginPageContent />
    </Suspense>
  );
};

export default Login;
