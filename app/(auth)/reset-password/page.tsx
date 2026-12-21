import { Suspense } from "react";

import ResetPasswordForm from "@/components/auth/reset-password-form";
import { buildNoIndexMetadata } from "@/lib/seo";

export const metadata = buildNoIndexMetadata({
  title: "Reset Password",
  description: "Reset your Fashion Shop account password with the code from your email.",
  path: "/reset-password",
});

const ResetPassword = () => {
  return (
    <Suspense fallback={<div>Loading reset password page...</div>}>
      <ResetPasswordForm />
    </Suspense>
  );
};

export default ResetPassword;
