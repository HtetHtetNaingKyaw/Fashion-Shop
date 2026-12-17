import { redirect } from "next/navigation";

import { SignupForm } from "@/components/auth/signup-form";
import { buildNoIndexMetadata } from "@/lib/seo";
import { getSession } from "@/lib/session";
import { Suspense } from "react";

export const metadata = buildNoIndexMetadata({
  title: "Create Account",
  description: "Create a Fashion Shop account to shop, save favourites and track orders.",
  path: "/register",
});

const RegisterPageContent = async () => {
  const session = await getSession();
  if (session) {
    redirect("/");
  }

  return (
    <>
      <SignupForm />
    </>
  );
};

const Register = () => {
  return (
    <Suspense fallback={<SignupForm />}>
      <RegisterPageContent />
    </Suspense>
  );
};

export default Register;
