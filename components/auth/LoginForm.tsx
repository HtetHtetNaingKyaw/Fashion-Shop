"use client";

import * as React from "react";
import { Suspense } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";

import { Button } from "@/components/ui/button";
import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker";

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { LoginFormInput, loginSchema } from "@/lib/validations/auth";
import AuthFormPanel from "./auth-form-panel";
import Link from "next/link";
import GoogleSignInButton from "./google-signin-btn";
import { validateLoginCredentials } from "@/app/actions/auth";
import { sanitizeCallbackUrl } from "@/lib/auth/safe-redirect";
import { Ghost } from "lucide-react";

function LoginFormInner() {
  const router = useRouter();

  const searchParam = useSearchParams();

  const callBackUrl = sanitizeCallbackUrl(searchParam.get("callBackUrl"));

  const [isPending, startTransition] = useTransition();

  const form = useForm<LoginFormInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  function onSubmit(data: LoginFormInput) {
    startTransition(async () => {
      const result = await validateLoginCredentials(data);
      if (!result.success) {
        if (
          result.code === "ACCOUNT_FROZEN" ||
          result.code === "ADMIN_ACCOUNT_EXISTS"
        ) {
          form.setError("root", {
            type: "manual",
            message: result.error,
          });
        } else {
          form.setError("email", {
            type: "manual",
            message:
              result.fieldErrors?.email?.[0] || "Invalid Email or Password!",
          });
          form.setError("password", {
            type: "manual",
            message:
              result.fieldErrors?.password?.[0] || "Invalid Email or Password!",
          });
        }

        if (result.error) {
          form.setError("root", {
            message: result.error,
          });
        }

        return;
      }

      const verifyOtpUrl = new URL("/verify-otp", window.location.origin);

      verifyOtpUrl.searchParams.set("email", result.data!.email);
      verifyOtpUrl.searchParams.set("flow", "login");

      if (callBackUrl) {
        verifyOtpUrl.searchParams.set("callBackUrl", callBackUrl);
      }

      router.push(verifyOtpUrl.toString());
    });
  }

  return (
    <AuthFormPanel
      title="Welcome Back"
      description="Sign in to access your favourites, carts and order history."
      footer={
        <>
          Don't Have an Account?{" "}
          <Link
            href={"/register"}
            className="text-foreground font-medium underline-offset-4 hover:underline"
          >
            Create One
          </Link>
        </>
      }
    >
      <GoogleSignInButton />
      <Marker variant="separator">
        <MarkerContent className="text-muted-foreground tracking-[0.18rem text-[11px] font-medium uppercase">
          or Continue With Email
        </MarkerContent>
      </Marker>
      <form id="form-rhf-demo" onSubmit={form.handleSubmit(onSubmit)}>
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
          <Controller
            name="password"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <PasswordInput
                  {...field}
                  id="password"
                  aria-invalid={fieldState.invalid}
                  placeholder="Your Password"
                  autoComplete="current-password"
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
            {isPending ? "Verifying..." : "Continue to Verify"}
          </Button>
          <Button
            variant="link"
            className="self-end"
            nativeButton={false}
            render={<Link href="/forgot-password" />}
          >
            Forgot Password?
          </Button>
        </FieldGroup>
      </form>
    </AuthFormPanel>
  );
}

export function LoginForm() {
  return (
    <Suspense fallback={<LoginFormInner />}>
      <LoginFormInner />
    </Suspense>
  );
}
