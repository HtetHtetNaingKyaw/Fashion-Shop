"use server";

import z, { success } from "zod";

import {
  EmailInput,
  emailSchema,
  LoginFormInput,
  loginSchema,
  OtpInput,
  otpSchema,
  RegisterFormInput,
  registerSchema,
} from "@/lib/validations/auth";
import { db } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { APIError } from "better-auth/api";
import { errorCodes } from "@/lib/error_code";
import { isAdminRole } from "@/lib/auth/role";
import {
  applyPendingRegisteration,
  upsertPendingRegisteration,
} from "@/lib/auth/pending_registeration";
import { error } from "console";

export const registerUser = async (data: RegisterFormInput) => {
  const parsed = registerSchema.safeParse(data);

  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const { name, email, password } = parsed.data;
  const normalizedEmail = email.toLocaleLowerCase();

  const existingUser = await db.orm.public.User.select(
    "id",
    "emailVerified",
    "role",
    "isFrozen",
  )
    .where({ email: normalizedEmail })
    .first();

  if (existingUser && existingUser?.isFrozen) {
    return {
      success: false,
      error: errorCodes.ACCOUNT_FROZEN.message,
      code: errorCodes.ACCOUNT_FROZEN.code,
    };
  }

  if (existingUser && isAdminRole(existingUser?.role)) {
    return {
      success: false,
      error: errorCodes.ADMIN_ACCOUNT_EXISTS.message,
      code: errorCodes.ADMIN_ACCOUNT_EXISTS.code,
    };
  }

  if (existingUser && existingUser?.emailVerified) {
    return {
      success: false,
      error: errorCodes.EMAIL_ALREADY_EXISTS.message,
      code: errorCodes.EMAIL_ALREADY_EXISTS.code,
    };
  }

  if (existingUser && !existingUser?.emailVerified) {
    try {
      await upsertPendingRegisteration(normalizedEmail, name, password);
      await auth.api.sendVerificationOTP({
        body: {
          email: normalizedEmail,
          type: "email-verification",
        },
        headers: await headers(),
      });
    } catch {
      return {
        success: false,
        error: "Failed to create pending Registeration.Please try again later.",
      };
    }

    return {
      success: true,
      data: { email: normalizedEmail, resumed: true },
    };
  }

  try {
    await auth.api.signUpEmail({
      body: {
        name,
        email: normalizedEmail,
        password,
      },
      headers: await headers(),
    });
  } catch (error) {
    const errorMessage =
      error instanceof APIError
        ? error.message
        : "Failed to create account. Please try again.";
    return {
      success: false,
      error: errorMessage,
    };
  }
  //related to better auth
  try {
    await auth.api.sendVerificationOTP({
      body: {
        email: normalizedEmail,
        type: "email-verification",
      },
      headers: await headers(),
    });
  } catch (error) {
    const errorMessage =
      error instanceof APIError
        ? error.message
        : "Failed to send verification email. Please try again.";
    return {
      success: false,
      error: errorMessage,
    };
  }

  return { success: true, data: { email: normalizedEmail } };
};

export const completeRegisterationVerification = async (input: OtpInput) => {
  const parsed = otpSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const { email, otp } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  try {
    await auth.api.verifyEmailOTP({
      body: {
        email: normalizedEmail,
        otp,
      },
      headers: await headers(),
    });
  } catch (error) {
    const errorMessage =
      error instanceof APIError
        ? error.message
        : "Failed to Verify OTP. Please try again later.";

    if (errorMessage.toLowerCase().includes("invalid otp")) {
      return {
        success: false,
        error: "Invalid OTP. Please check the code and try again.",
      };
    }

    if (errorMessage.toLowerCase().includes("expired")) {
      return {
        success: false,
        error: "OTP has expired. Please request a new code.",
      };
    }

    return {
      success: false,
      error: errorMessage,
    };
  }

  await applyPendingRegisteration(normalizedEmail);

  return { success: true };
};

export const resendRegisterationVerification = async (input: EmailInput) => {
  const parsed = emailSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const { email } = parsed.data;
  const normalizedEmail = email.toLocaleLowerCase();

  const existingUser = await db.orm.public.User.select(
    "id",
    "emailVerified",
    "isFrozen",
    "role",
  )
    .where({ email: normalizedEmail })
    .first();

  if (!existingUser) {
    return {
      success: false,
      error: "No account found with this email. Please register first!",
    };
  }

  if (existingUser?.isFrozen) {
    return {
      success: false,
      error: errorCodes.ACCOUNT_FROZEN.message,
      code: errorCodes.ACCOUNT_FROZEN.code,
    };
  }

  if (isAdminRole(existingUser?.role)) {
    return {
      success: false,
      error: errorCodes.ADMIN_ACCOUNT_EXISTS.message,
      code: errorCodes.ADMIN_ACCOUNT_EXISTS.code,
    };
  }

  if (existingUser?.emailVerified) {
    return {
      success: false,
      error: errorCodes.EMAIL_ALREADY_EXISTS.message,
      code: errorCodes.EMAIL_ALREADY_EXISTS.code,
    };
  }

  try {
    await auth.api.sendVerificationOTP({
      body: {
        email: normalizedEmail,
        type: "email-verification",
      },
      headers: await headers(),
    });
  } catch (error) {
    const errorMessage =
      error instanceof APIError
        ? error.message
        : "Failed to resend verification Code. Please try again.";
    return {
      success: false,
      error: errorMessage,
    };
  }

  return {
    success: true,
    data: normalizedEmail,
    message: "Verification email sent successfully.",
  };
};

export const validateLoginCredentials = async (input: LoginFormInput) => {
  const parsed = loginSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const { email, password } = parsed.data;
  const normalizedEmail = email.toLocaleLowerCase();

  const existingUser = await db.orm.public.User.select("role", "isFrozen")
    .where({ email: normalizedEmail })
    .first();

  if (!existingUser) {
    return {
      success: false,
      error: "No account found with this email, Please register first.",
    };
  }

  if (existingUser?.isFrozen) {
    return {
      success: false,
      error: errorCodes.ACCOUNT_FROZEN.message,
      code: errorCodes.ACCOUNT_FROZEN.code,
    };
  }

  if (isAdminRole(existingUser?.role)) {
    return {
      success: false,
      error: errorCodes.ADMIN_ACCOUNT_EXISTS.message,
      code: errorCodes.ADMIN_ACCOUNT_EXISTS.code,
    };
  }

  try {
    const SigninRes = await auth.api.signInEmail({
      body: {
        email: normalizedEmail,
        password,
      },
      headers: await headers(),
    });

    if (!SigninRes) {
      return {
        success: false,
        error: "Invalid Email or Password! Please try again later.",
      };
    }

    await auth.api.signOut({
      headers: await headers(),
    });

    await auth.api.sendVerificationOTP({
      body: {
        email: normalizedEmail,
        type: "sign-in",
      },
      headers: await headers(),
    });

    return {
      success: true,
      data: { email: normalizedEmail },
      message: "Login Credentials validate successfully.",
    };
  } catch (error) {
    const errorMessage =
      error instanceof APIError
        ? error.message
        : "Failed to validate Login Credentials. Please try again.";
    return {
      success: false,
      error: errorMessage,
    };
  }
};
