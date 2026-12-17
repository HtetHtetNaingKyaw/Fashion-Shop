import VerifyOtpForm from "@/components/auth/verify-otp-form";
import { buildNoIndexMetadata } from "@/lib/seo";
import React from "react";

export const metadata = buildNoIndexMetadata({
  title: "Verify Your Account",
  description: "Enter the verification code sent to your email.",
  path: "/verify-otp",
});

const VerifyOtp = () => {
  return <VerifyOtpForm />;
};

export default VerifyOtp;
