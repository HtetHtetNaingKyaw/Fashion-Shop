import type { Metadata } from "next";

export const SITE_NAME = "Fashion Shop";
export const SITE_LOCALE = "en_US";
export const SITE_DESCRIPTION =
  "Shop the latest fashion for men, women, teens and kids at Fashion Shop. Discover clothing, accessories and more with fast delivery and easy returns.";

const FALLBACK_SITE_URL = "http://localhost:3000";

const normalizeUrl = (value: string | undefined): string | null => {
  if (!value) return null;

  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
};

export const SITE_URL =
  normalizeUrl(process.env.NEXT_PUBLIC_SITE_URL) ??
  normalizeUrl(process.env.BETTER_AUTH_URL) ??
  FALLBACK_SITE_URL;

export const absoluteUrl = (path = "/"): string =>
  new URL(path, SITE_URL).toString();

/**
 * Robots directive for private or non-indexable pages
 * (auth, cart, account, error pages, etc.).
 */
export const noIndexMetadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
      "max-video-preview": -1,
      "max-image-preview": "none",
      "max-snippet": -1,
    },
  },
};

/**
 * Root metadata applied in `app/layout.tsx`.
 * `metadataBase` lets child segments use relative URLs for canonical and OG images.
 */
export const siteMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Latest Fashion for Men, Women & Kids`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "fashion shop",
    "online fashion",
    "men's clothing",
    "women's clothing",
    "kids fashion",
    "clothing store",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: SITE_LOCALE,
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} | Latest Fashion for Men, Women & Kids`,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | Latest Fashion for Men, Women & Kids`,
    description: SITE_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
  },
};

type MetadataImage = string | { url: string; alt?: string };

type BuildMetadataOptions = {
  /** Page title. The root layout appends "| Fashion Shop" automatically. */
  title: string;
  /** Page description. Falls back to the site description. */
  description?: string;
  /** Route path used for canonical, Open Graph and Twitter URLs (e.g. `/porducts/tee`). */
  path?: string;
  /** Absolute or root-relative image URL used for social previews. */
  image?: MetadataImage | null;
  /** Open Graph type. Defaults to `"website"`. */
  type?: "website" | "article";
  /** Adds `noindex, nofollow` robots directives. Use for private/utility pages. */
  noIndex?: boolean;
};

/**
 * Builds a complete, consistent `Metadata` object for a page.
 *
 * @example
 * export const metadata = buildMetadata({
 *   title: "Shop Collection",
 *   description: "Browse the latest fashion.",
 *   path: "/",
 * });
 */
export function buildMetadata({
  title,
  description = SITE_DESCRIPTION,
  path = "/",
  image,
  type = "website",
  noIndex = false,
}: BuildMetadataOptions): Metadata {
  const resolvedImage = image
    ? typeof image === "string"
      ? { url: image, alt: title }
      : { alt: title, ...image }
    : undefined;
  const images = resolvedImage ? [resolvedImage] : undefined;

  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type,
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
      ...(images ? { images } : {}),
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title,
      description,
      ...(images ? { images: images.map((item) => item.url) } : {}),
    },
    ...(noIndex ? noIndexMetadata : {}),
  };
}

type ProductMetadataInput = {
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
};

/**
 * Builds metadata for a product detail page.
 * Route matches the existing `app/(shop)/porducts/[slug]` segment.
 */
export function buildProductMetadata({
  name,
  slug,
  description,
  imageUrl,
}: ProductMetadataInput): Metadata {
  const resolvedDescription =
    description?.trim() || `Shop ${name} at ${SITE_NAME}. ${SITE_DESCRIPTION}`;

  return buildMetadata({
    title: name,
    description: resolvedDescription,
    path: `/porducts/${slug}`,
    image: imageUrl ?? undefined,
  });
}

/**
 * Metadata for pages that should never be indexed (login, register, cart, 404, etc.).
 */
export function buildNoIndexMetadata({
  title,
  description = SITE_DESCRIPTION,
  path,
}: {
  title: string;
  description?: string;
  path?: string;
}): Metadata {
  return buildMetadata({
    title,
    description,
    path,
    noIndex: true,
  });
}
