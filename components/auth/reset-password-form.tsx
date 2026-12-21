"use client";

import { REGEXP_ONLY_DIGITS } from "input-otp";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, useTransition } from "react";
import Link from "next/link";

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldDescription,
} from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import {
  ResetPasswordInput,
  resetPasswordSchema,
} from "@/lib/validations/auth";
import {
  requestPasswordResetOtp,
  resetPasswordWithOtp,
} from "@/app/actions/password-reset";
import { errorCodes } from "@/lib/error_code";
import AuthFormPanel from "./auth-form-panel";

const ResetPasswordFormInner = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const form = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email,
      otp: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = (data: ResetPasswordInput) => {
    startTransition(async () => {
      const result = await resetPasswordWithOtp(data);

      if (!result.success) {
        if (
          result.code === errorCodes.ACCOUNT_FROZEN.code ||
          result.code === errorCodes.ADMIN_ACCOUNT_EXISTS.code
        ) {
          form.setError("root", { message: result.error });
          return;
        }

        if (result.fieldErrors) {
          Object.entries(result.fieldErrors).forEach(([field, errors]) => {
            if (errors && errors.length > 0) {
              form.setError(field as keyof ResetPasswordInput, {
                message: errors.join(", "),
              });
            }
          });
        }

        if (result.error) {
          form.setError("root", { message: result.error });
        }
        return;
      }

      router.replace("/login");
    });
  };

  const handleResendCode = () => {
    const emailValue = form.getValues("email");

    startTransition(async () => {
      const result = await requestPasswordResetOtp({ email: emailValue });

      if (!result.success) {
        if (
          result.code === errorCodes.ACCOUNT_FROZEN.code ||
          result.code === errorCodes.ADMIN_ACCOUNT_EXISTS.code
        ) {
          form.setError("root", { message: result.error });
          return;
        }

        form.setError("root", {
          message: result.error ?? "Failed to resend reset code.",
        });
        return;
      }

      form.clearErrors("root");
      form.setValue("otp", "");
      setResendMessage(
        result.message ??
          "A new password reset code has been sent to your email address.",
      );
    });
  };

  return (
    <AuthFormPanel
      title="Reset your Password"
      description="Enter the 6-digit code sent to your email and choose a new password."
      footer={
        <>
          Remember your password?{" "}
          <Link
            href="/login"
            className="text-foreground font-medium underline-offset-4 hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FieldGroup className="gap-4">
          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  {...field}
                  id="email"
                  type="email"
                  required
                  aria-invalid={fieldState.invalid}
                  placeholder="Your Email"
                  autoComplete="email"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <Controller
            name="otp"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="otp">Reset Code</FieldLabel>
                <FieldDescription>
                  Code expires quickly for your security.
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
          <Controller
            name="password"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="password">New Password</FieldLabel>
                <PasswordInput
                  {...field}
                  id="password"
                  aria-invalid={fieldState.invalid}
                  placeholder="New Password"
                  autoComplete="new-password"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          <Controller
            name="confirmPassword"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="confirmPassword">
                  Confirm Password
                </FieldLabel>
                <PasswordInput
                  {...field}
                  id="confirmPassword"
                  aria-invalid={fieldState.invalid}
                  placeholder="Confirm New Password"
                  autoComplete="new-password"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
          {form.formState.errors.root && (
            <FieldError>{form.formState.errors.root.message}</FieldError>
          )}
          {resendMessage && (
            <div className="bg-primary/50 border-primary/20 rounded-xl px-5 py-3 text-sm text-green-500">
              {resendMessage}
            </div>
          )}
          <Button
            type="submit"
            className="h-11 w-full rounded-xl"
            disabled={isPending}
          >
            {isPending ? "Resetting..." : "Reset Password"}
          </Button>
          <Button
            type="button"
            variant="destructive"
            className="h-11 w-full rounded-xl"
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

const ResetPasswordForm = () => {
  return (
    <Suspense>
      <ResetPasswordFormInner />
    </Suspense>
  );
};

export default ResetPasswordForm;
