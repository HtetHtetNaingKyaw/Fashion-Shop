"use server";

import * as z from "zod";
import { headers } from "next/headers";
import { APIError } from "better-auth/api";

import { auth } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { errorCodes } from "@/lib/error_code";
import { isAdminRole } from "@/lib/auth/role";
import {
  EmailInput,
  emailSchema,
  ResetPasswordInput,
  resetPasswordSchema,
} from "@/lib/validations/auth";

export const requestPasswordResetOtp = async (input: EmailInput) => {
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
    "role",
    "isFrozen",
  )
    .where({ email: normalizedEmail })
    .first();

  if (!existingUser) {
    return {
      success: false,
      error: "No account found with this email. Please register first!",
    };
  }

  if (existingUser.isFrozen) {
    return {
      success: false,
      error: errorCodes.ACCOUNT_FROZEN.message,
      code: errorCodes.ACCOUNT_FROZEN.code,
    };
  }

  if (isAdminRole(existingUser.role)) {
    return {
      success: false,
      error: errorCodes.ADMIN_ACCOUNT_EXISTS.message,
      code: errorCodes.ADMIN_ACCOUNT_EXISTS.code,
    };
  }

  try {
    await auth.api.sendVerificationOTP({
      body: {
        email: normalizedEmail,
        type: "forget-password",
      },
      headers: await headers(),
    });
  } catch (error) {
    const errorMessage =
      error instanceof APIError
        ? error.message
        : "Failed to send reset code. Please try again.";
    return {
      success: false,
      error: errorMessage,
    };
  }

  return {
    success: true,
    data: { email: normalizedEmail },
    message: "Password reset code sent successfully.",
  };
};

export const resetPasswordWithOtp = async (input: ResetPasswordInput) => {
  const parsed = resetPasswordSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const { email, otp, password } = parsed.data;
  const normalizedEmail = email.toLocaleLowerCase();

  const existingUser = await db.orm.public.User.select("role", "isFrozen")
    .where({ email: normalizedEmail })
    .first();

  if (!existingUser) {
    return {
      success: false,
      error: "No account found with this email. Please register first!",
    };
  }

  if (existingUser.isFrozen) {
    return {
      success: false,
      error: errorCodes.ACCOUNT_FROZEN.message,
      code: errorCodes.ACCOUNT_FROZEN.code,
    };
  }

  if (isAdminRole(existingUser.role)) {
    return {
      success: false,
      error: errorCodes.ADMIN_ACCOUNT_EXISTS.message,
      code: errorCodes.ADMIN_ACCOUNT_EXISTS.code,
    };
  }

  try {
    await auth.api.resetPasswordEmailOTP({
      body: {
        email: normalizedEmail,
        otp,
        password,
      },
      headers: await headers(),
    });
  } catch (error) {
    const errorMessage =
      error instanceof APIError
        ? error.message
        : "Failed to reset password. Please try again.";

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

  return {
    success: true,
    message: "Password reset successfully. Please sign in with your new password.",
  };
};
