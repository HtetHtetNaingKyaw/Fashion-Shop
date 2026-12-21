"use client";

import * as React from "react";
import { Controller, useForm } from "react-hook-form";
// import { toast } from "sonner"
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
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
import { RegisterFormInput, registerSchema } from "@/lib/validations/auth";
import { signUp, emailOtp } from "@/lib/auth-client";
import { registerUser } from "@/app/actions/auth";
import AuthFormPanel from "./auth-form-panel";
import Link from "next/link";
import GoogleSignInButton from "./google-signin-btn";

export function SignupForm() {
  const router = useRouter();

  const [isPending, startTransition] = useTransition();

  const form = useForm<RegisterFormInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  function onSubmit(data: RegisterFormInput) {
    startTransition(async () => {
      const result = await registerUser(data);

      if (!result.success) {
        if (result.code === "ACCOUNT_FROZEN") {
          router.push("/login/frozen");
          return;
        }

        if (result.fieldErrors) {
          Object.entries(result.fieldErrors).forEach(([field, errors]) => {
            if (errors && errors.length > 0) {
              form.setError(field as keyof RegisterFormInput, {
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

      const verifyOtpUrl = new URL("/verify-otp", window.location.origin);

      verifyOtpUrl.searchParams.set("email", result.data!.email);
      verifyOtpUrl.searchParams.set("flow", "register");

      if (result.data?.resumed) {
        verifyOtpUrl.searchParams.set("resumed", "true");
      }
      router.push(verifyOtpUrl.toString());

      // router.push(
      //   `/verify-otp?email=${encodeURIComponent(data.email)}&flow=registeration&resumed=${result.data?.resumed ? "true" : "false"}`,
      // );
    });
  }

  return (
    <AuthFormPanel
      title="Create your Account"
      description="Join Fashion Shop to save favorites, track orders, and shop curated collections."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href={"/login"}
            className="text-foreground font-medium underline-offset-4 hover:underline"
          >
            Sign in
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
            name="name"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="name">Full Name</FieldLabel>
                <Input
                  {...field}
                  id="name"
                  aria-invalid={fieldState.invalid}
                  placeholder="Your Name"
                  autoComplete="name"
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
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
          <div className="grid gap-5 sm:grid-cols-2">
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
                    placeholder="Confirm Password"
                    autoComplete="new-password"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>
          {form.formState.errors.root && (
            <FieldError errors={[form.formState.errors.root]} />
          )}
          <Button
            type="submit"
            className="h-11 w-full rounded-xl"
            disabled={isPending}
          >
            {isPending ? "Creating Account" : "Create Account"}
          </Button>
        </FieldGroup>
      </form>
    </AuthFormPanel>
  );
}
