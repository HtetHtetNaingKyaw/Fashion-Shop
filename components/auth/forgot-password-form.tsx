"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { EmailInput, emailSchema } from "@/lib/validations/auth";
import { requestPasswordResetOtp } from "@/app/actions/password-reset";
import { errorCodes } from "@/lib/error_code";
import AuthFormPanel from "./auth-form-panel";

const ForgotPasswordForm = () => {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const form = useForm<EmailInput>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = (data: EmailInput) => {
    startTransition(async () => {
      const result = await requestPasswordResetOtp(data);

      if (!result.success) {
        if (
          result.code === errorCodes.ACCOUNT_FROZEN.code ||
          result.code === errorCodes.ADMIN_ACCOUNT_EXISTS.code
        ) {
          form.setError("root", { message: result.error });
          return;
        }

        if (result.fieldErrors?.email?.[0]) {
          form.setError("email", {
            message: result.fieldErrors.email[0],
          });
        }

        if (result.error) {
          form.setError("root", { message: result.error });
        }
        return;
      }

      const resetUrl = new URL("/reset-password", window.location.origin);
      resetUrl.searchParams.set("email", result.data!.email);
      router.push(resetUrl.toString());
    });
  };

  return (
    <AuthFormPanel
      title="Forgot Password?"
      description="Enter your email address and we will send you a 6-digit code to reset your password."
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
        <FieldGroup className="gap-5">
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
          {form.formState.errors.root && (
            <FieldError errors={[form.formState.errors.root]} />
          )}
          <Button
            type="submit"
            className="h-11 w-full rounded-xl"
            disabled={isPending}
          >
            {isPending ? "Sending..." : "Send Reset Code"}
          </Button>
        </FieldGroup>
      </form>
    </AuthFormPanel>
  );
};

export default ForgotPasswordForm;
