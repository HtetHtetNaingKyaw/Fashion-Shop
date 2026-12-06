"use client";

import { REGEXP_ONLY_DIGITS } from "input-otp";

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";

import { Controller, useForm } from "react-hook-form";
// import { toast } from "sonner"
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, useTransition } from "react";

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldDescription,
} from "@/components/ui/field";
import { OtpInput, otpSchema } from "@/lib/validations/auth";
import { sanitizeCallbackUrl } from "@/lib/auth/safe-redirect";
import AuthFormPanel from "./auth-form-panel";
import { Button } from "../ui/button";
import {
  completeRegisterationVerification,
  resendRegisterationVerification,
} from "@/app/actions/auth";
import { errorCodes } from "@/lib/error_code";
import { emailOtp, signIn } from "@/lib/auth-client";

const VerifyOtpFormInner = () => {
  const router = useRouter();
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  const searchParam = useSearchParams();
  const email = searchParam.get("email") ?? "";
  const flow = searchParam.get("flow") ?? "";
  const resumed = searchParam.get("resumed") === "true";
  const callBackUrl = sanitizeCallbackUrl(searchParam.get("callBackUrl"));

  const [isPending, startTransition] = useTransition();

  const form = useForm<OtpInput>({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      email,
      otp: "",
    },
  });

  const onSubmit = (data: OtpInput) => {
    startTransition(async () => {
      if (flow === "login") {
        const { error } = await signIn.emailOtp({
          email: data.email,
          otp: data.otp,
        });

        if (error) {
          form.setError("root", {
            message: error.message || "Failed to verify OTP. Please try again.",
          });
          return;
        }
      } else {
        const res = await completeRegisterationVerification(data);
        if (!res.success) {
          if (res.fieldErrors) {
            Object.entries(res.fieldErrors).forEach(([field, errors]) => {
              if (errors && errors.length > 0) {
                form.setError(field as keyof OtpInput, {
                  message: errors.join(", "),
                });
              }
            });
          }

          if (res.error) {
            form.setError("root", { message: res.error });
          }
          return;
        }
      }
      router.replace(callBackUrl);
    });
  };

  const handleResendCode = () => {
    startTransition(async () => {
      if (flow === "login") {
        const { error } = await emailOtp.sendVerificationOtp({
          email,
          type: "sign-in",
        });

        if (error) {
          form.setError("root", {
            message: error.message || "Failed to resend Verification Code",
          });
        }

        form.clearErrors("root");
        form.setValue("otp", "");
        setResendMessage(
          "A new Verification code has been sent to your email address.",
        );
        return;
      } else {
        const result = await resendRegisterationVerification({ email });

        if (!result.success) {
          if (result.code === errorCodes.ACCOUNT_FROZEN.code) {
            form.setError("root", {
              message: errorCodes.ACCOUNT_FROZEN.message,
            });
            return;
          }
          form.setError("root", {
            message: result.error ?? "Failed to resend verification code.",
          });
          return;
        }
        form.clearErrors("root");
        form.setValue("otp", "");
        setResendMessage(
          result.message ??
            "A new Verification code has been sent to your email address.",
        );
      }
    });
  };

  return (
    <AuthFormPanel
      title="Check your Email"
      description={`Please Enter the 6 digits code sent to :${email}`}
    >
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup className="gap-3">
          <Controller
            name="otp"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="name">Verification Code</FieldLabel>
                <FieldDescription>
                  Code expire quickly for your security
                </FieldDescription>
                <InputOTP
                  maxLength={6}
                  value={field.value}
                  onChange={field.onChange}
                  pattern={REGEXP_ONLY_DIGITS}
                  containerClassName="justify-center my-3 sm:justify-start gap-2"
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} className="size-11" />
                    <InputOTPSlot index={1} className="size-11" />
                  </InputOTPGroup>
                  <InputOTPSeparator />
                  <InputOTPGroup>
                    <InputOTPSlot index={2} className="size-11" />
                    <InputOTPSlot index={3} className="size-11" />
                  </InputOTPGroup>
                  <InputOTPSeparator />
                  <InputOTPGroup>
                    <InputOTPSlot index={4} className="size-11" />
                    <InputOTPSlot index={5} className="size-11" />
                  </InputOTPGroup>
                </InputOTP>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          {form.formState.errors.root && (
            <FieldError>{form.formState.errors.root?.message}</FieldError>
          )}
          {resendMessage && (
            <div className="bg-primary/50 border-primary/20 rounded-xl px-5 py-3 text-sm text-green-500">
              {resendMessage}
            </div>
          )}
          <Button
            type="submit"
            className={"h-11 w-full rounded-xl sm:w-auto"}
            disabled={isPending}
          >
            {isPending ? "verifying..." : "Verify OTP"}
          </Button>
          <Button
            type="button"
            variant={"destructive"}
            className={"h-11 w-full rounded-xl sm:w-auto"}
            disabled={isPending}
            onClick={handleResendCode}
          >
            Resend Code
          </Button>
        </FieldGroup>
      </form>
    </AuthFormPanel>
  );
};

const VerifyOtpForm = () => {
  return (
    <Suspense>
      <VerifyOtpFormInner />
    </Suspense>
  );
};

export default VerifyOtpForm;
