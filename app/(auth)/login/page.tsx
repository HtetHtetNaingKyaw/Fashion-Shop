
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/LoginForm";
import { getSession } from "@/lib/session";

const LoginPageContent = async () => {
  const session = await getSession();

  if (session) {
    redirect("/");
  }

  return <LoginForm />;
};

const Login = () => {
  return (
    <Suspense fallback={<div>Loading login page...</div>}>
      <LoginPageContent />
    </Suspense>
  );
};

export default Login;
