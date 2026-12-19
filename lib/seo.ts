import type { Metadata } from "next";

export const SITE_NAME = "Fashion Shop";
export const SITE_LOCALE = "en_US";
export const SITE_DESCRIPTION =
  "Shop the latest fashion for men, women, teens and kids at Fashion Shop. Discover clothing, accessories and more with fast delivery and easy returns.";

const siteUrl = (value: string | undefined) => {
  if (!value) return null;

  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
};

export const SITE_URL =
  siteUrl(process.env.NEXT_PUBLIC_SITE_URL) ??
  siteUrl(process.env.BETTER_AUTH_URL) ??
  "http://localhost:3000";

export const absoluteUrl = (path = "/") =>
  new URL(path, SITE_URL).toString();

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

type BuildMetadataInput = {
  title: string;
  description?: string;
  path?: string;
  image?: string | { url: string; alt?: string } | null;
  type?: "website" | "article";
  noIndex?: boolean;
};

export const buildMetadata = ({
  title,
  description = SITE_DESCRIPTION,
  path = "/",
  image,
  type = "website",
  noIndex = false,
}: BuildMetadataInput): Metadata => {
  const resolvedImage = image
    ? typeof image === "string"
      ? { url: image, alt: title }
      : { alt: title, ...image }
    : null;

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
      ...(resolvedImage ? { images: [resolvedImage] } : {}),
    },
    twitter: {
      card: resolvedImage ? "summary_large_image" : "summary",
      title,
      description,
      ...(resolvedImage ? { images: [resolvedImage.url] } : {}),
    },
    ...(noIndex ? noIndexMetadata : {}),
  };
};

type ProductMetadataInput = {
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
};

export const buildProductMetadata = ({
  name,
  slug,
  description,
  imageUrl,
}: ProductMetadataInput): Metadata => {
  return buildMetadata({
    title: name,
    description:
      description?.trim() || `Shop ${name} at ${SITE_NAME}. ${SITE_DESCRIPTION}`,
    path: `/porducts/${slug}`,
    image: imageUrl,
  });
};

export const buildNoIndexMetadata = ({
  title,
  description = SITE_DESCRIPTION,
  path,
}: {
  title: string;
  description?: string;
  path?: string;
}): Metadata => {
  return buildMetadata({
    title,
    description,
    path,
    noIndex: true,
  });
};
