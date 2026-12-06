import { trim } from "zod";

const DEFAULT_REDIRECT_URL = "/";

export const sanitizeCallbackUrl = (
  callbackUrl: string | null | undefined,
  fallback: string = DEFAULT_REDIRECT_URL,
) => {
  if (!callbackUrl || typeof callbackUrl !== "string") {
    return fallback;
  }

  const trimmedUrl = callbackUrl.trim();

  if (!trimmedUrl.startsWith("/") || trimmedUrl.startsWith("//")) {
    return fallback;
  }

  if (trimmedUrl.includes("\\") || trimmedUrl.includes("@")) {
    return fallback;
  }

  try {
    const url = new URL(trimmedUrl, "http://localhost:3000");
    if (url.origin !== "http://localhost:3000") {
      return fallback;
    }
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }

};
