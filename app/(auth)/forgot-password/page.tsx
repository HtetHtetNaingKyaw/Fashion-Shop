import { Suspense } from "react";

import ForgotPasswordForm from "@/components/auth/forgot-password-form";
import { buildNoIndexMetadata } from "@/lib/seo";

export const metadata = buildNoIndexMetadata({
  title: "Forgot Password",
  description: "Request a password reset code for your Fashion Shop account.",
  path: "/forgot-password",
});

const ForgotPassword = () => {
  return (
    <Suspense fallback={<div>Loading forgot password page...</div>}>
      <ForgotPasswordForm />
    </Suspense>
  );
};

export default ForgotPassword;
