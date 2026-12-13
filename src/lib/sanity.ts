import { createClient } from "@sanity/client";
import { createImageUrlBuilder } from "@sanity/image-url";
import { SITE_DESCRIPTION, SITE_TITLE } from "../consts";

export interface SanityImage {
  _type?: "image";
  asset?: {
    _ref?: string;
    _type?: "reference";
    url?: string;
  };
  crop?: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
  hotspot?: {
    x: number;
    y: number;
    height: number;
    width: number;
  };
  alt?: string;
  caption?: string;
}

export interface SanityPost {
  _id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  pubDate: Date;
  updatedDate?: Date;
  heroImage?: SanityImage;
  body: any[];
}

export interface SanityApp {
  _id: string;
  slug: string;
  title: string;
  description: string;
  version: string;
  category: string;
  platform: string[];
  downloadUrl?: string;
  downloadText: string;
  githubUrl?: string;
  size?: string;
  pubDate: Date;
  updatedDate?: Date;
  isFree: boolean;
  isOpenSource: boolean;
  featured: boolean;
  appIcon?: SanityImage;
  heroImage?: SanityImage;
  screenshots: SanityImage[];
  body: any[];
}

export interface SanitySiteSettings {
  authorName: string;
  siteShortName: string;
  copyrightName: string;
  authorAvatar?: SanityImage;
  aboutTitle: string;
  aboutDescription: string;
  aboutCategory: string;
  aboutPubDate: Date;
  aboutHeroImage?: SanityImage;
  aboutBody: any[];
  youtubeUrl?: string;
  instagramUrl?: string;
  threadsUrl?: string;
  tiktokUrl?: string;
  githubUrl?: string;
  siteTitle: string;
  siteDescription: string;
  defaultOgImage?: SanityImage;
}

const projectId =
  import.meta.env.PUBLIC_SANITY_PROJECT_ID ||
  process.env.PUBLIC_SANITY_PROJECT_ID ||
  "";
const dataset =
  import.meta.env.PUBLIC_SANITY_DATASET ||
  process.env.PUBLIC_SANITY_DATASET ||
  "production";
const token =
  import.meta.env.SANITY_API_TOKEN || process.env.SANITY_API_TOKEN || undefined;

let warnedMissingConfig = false;

export function isSanityConfigured(): boolean {
  return Boolean(projectId && projectId.trim() !== "");
}

export const sanityClient = isSanityConfigured()
  ? createClient({
      projectId,
      dataset,
      apiVersion: "2026-01-01",
      useCdn: false,
      ...(token ? { token } : {}),
    })
  : null;

const builder = sanityClient ? createImageUrlBuilder(sanityClient) : null;

export function urlFor(source: SanityImage | undefined | null) {
  if (!builder || !source?.asset) return null;
  return builder.image(source);
}

export function getImageUrl(
  source: SanityImage | undefined | null,
  options?: { width?: number; height?: number; quality?: number },
): string | undefined {
  const img = urlFor(source);
  if (!img) return undefined;

  let chain = img.auto("format");
  if (options?.width) chain = chain.width(options.width);
  if (options?.height) chain = chain.height(options.height).fit("crop");
  if (options?.quality) chain = chain.quality(options.quality);

  return chain.url();
}

function warnIfNotConfigured() {
  if (!warnedMissingConfig) {
    warnedMissingConfig = true;
    console.warn(
      "[sanity] PUBLIC_SANITY_PROJECT_ID belum diisi. Menggunakan data kosong/default sampai env Sanity dikonfigurasi.",
    );
  }
}

const DEFAULT_ABOUT_BODY = [
  {
    _type: "block",
    _key: "default-about-1",
    style: "normal",
    markDefs: [],
    children: [
      {
        _type: "span",
        _key: "default-about-span-1",
        text: "Hi, aku MA! Dan ini adalah tempatku sharing apapun, tujuannya adalah sebagai arsip pribadi sekaligus mungkin bisa bermanfaat buat temen-temen yang baca, blog ini juga aku buat untuk berlatih kemampuanku dalam menulis, jadi harap maklum kalo tulisannya masih berantakan ya :)",
        marks: [],
      },
    ],
  },
];

export const DEFAULT_SITE_SETTINGS: SanitySiteSettings = {
  authorName: "Just Sharing by MA",
  siteShortName: "JSBYMA",
  copyrightName: "MA",
  aboutTitle: "About Me",
  aboutDescription: "Sharing knowledge and insights",
  aboutCategory: "Personal",
  aboutPubDate: new Date("2026-07-15T00:00:00.000Z"),
  aboutBody: DEFAULT_ABOUT_BODY,
  tiktokUrl: "https://www.tiktok.com/@just4sharing",
  siteTitle: SITE_TITLE,
  siteDescription: SITE_DESCRIPTION,
};

let cachedSettings: Promise<SanitySiteSettings> | null = null;
let cachedPosts: Promise<SanityPost[]> | null = null;
let cachedApps: Promise<SanityApp[]> | null = null;

export async function getAllPosts(): Promise<SanityPost[]> {
  if (!sanityClient) {
    warnIfNotConfigured();
    return [];
  }

  if (!cachedPosts) {
    cachedPosts = sanityClient
      .fetch<any[]>(
        `*[_type == "post" && defined(slug.current)] | order(pubDate desc) {
          _id,
          "slug": slug.current,
          title,
          description,
          category,
          pubDate,
          updatedDate,
          heroImage,
          body
        }`,
      )
      .then((rows) =>
        (rows || []).map((row) => ({
          _id: row._id,
          slug: row.slug,
          title: row.title || "Untitled",
          description: row.description || "",
          category: row.category || "General",
          pubDate: row.pubDate ? new Date(row.pubDate) : new Date(),
          updatedDate: row.updatedDate ? new Date(row.updatedDate) : undefined,
          heroImage: row.heroImage,
          body: row.body || [],
        })),
      );
  }

  return cachedPosts;
}

export async function getAllApps(): Promise<SanityApp[]> {
  if (!sanityClient) {
    warnIfNotConfigured();
    return [];
  }

  if (!cachedApps) {
    cachedApps = sanityClient
      .fetch<any[]>(
        `*[_type == "app" && defined(slug.current)] | order(pubDate desc) {
          _id,
          "slug": slug.current,
          title,
          description,
          version,
          category,
          platform,
          downloadUrl,
          downloadText,
          githubUrl,
          size,
          pubDate,
          updatedDate,
          isFree,
          isOpenSource,
          featured,
          appIcon,
          heroImage,
          screenshots,
          body
        }`,
      )
      .then((rows) =>
        (rows || []).map((row) => ({
          _id: row._id,
          slug: row.slug,
          title: row.title || "Untitled App",
          description: row.description || "",
          version: row.version || "1.0.0",
          category: row.category || "Utility",
          platform: Array.isArray(row.platform) ? row.platform : ["Windows"],
          downloadUrl: row.downloadUrl || undefined,
          downloadText: row.downloadText || "Download",
          githubUrl: row.githubUrl || undefined,
          size: row.size || undefined,
          pubDate: row.pubDate ? new Date(row.pubDate) : new Date(),
          updatedDate: row.updatedDate ? new Date(row.updatedDate) : undefined,
          isFree: row.isFree ?? true,
          isOpenSource: row.isOpenSource ?? false,
          featured: row.featured ?? false,
          appIcon: row.appIcon,
          heroImage: row.heroImage,
          screenshots: Array.isArray(row.screenshots) ? row.screenshots : [],
          body: row.body || [],
        })),
      );
  }

  return cachedApps;
}

export async function getSiteSettings(): Promise<SanitySiteSettings> {
  if (!sanityClient) {
    warnIfNotConfigured();
    return DEFAULT_SITE_SETTINGS;
  }

  if (!cachedSettings) {
    cachedSettings = sanityClient
      .fetch<any>(
        `*[_type == "siteSettings"][0] {
          authorName,
          siteShortName,
          copyrightName,
          authorAvatar,
          aboutTitle,
          aboutDescription,
          aboutCategory,
          aboutPubDate,
          aboutHeroImage,
          aboutBody,
          youtubeUrl,
          instagramUrl,
          threadsUrl,
          tiktokUrl,
          githubUrl,
          siteTitle,
          siteDescription,
          defaultOgImage
        }`,
      )
      .then((row) => {
        if (!row) return DEFAULT_SITE_SETTINGS;
        return {
          authorName: row.authorName || DEFAULT_SITE_SETTINGS.authorName,
          siteShortName:
            row.siteShortName || DEFAULT_SITE_SETTINGS.siteShortName,
          copyrightName:
            row.copyrightName || DEFAULT_SITE_SETTINGS.copyrightName,
          authorAvatar: row.authorAvatar,
          aboutTitle: row.aboutTitle || DEFAULT_SITE_SETTINGS.aboutTitle,
          aboutDescription:
            row.aboutDescription || DEFAULT_SITE_SETTINGS.aboutDescription,
          aboutCategory:
            row.aboutCategory || DEFAULT_SITE_SETTINGS.aboutCategory,
          aboutPubDate: row.aboutPubDate
            ? new Date(row.aboutPubDate)
            : DEFAULT_SITE_SETTINGS.aboutPubDate,
          aboutHeroImage: row.aboutHeroImage,
          aboutBody:
            Array.isArray(row.aboutBody) && row.aboutBody.length > 0
              ? row.aboutBody
              : DEFAULT_ABOUT_BODY,
          youtubeUrl: row.youtubeUrl || undefined,
          instagramUrl: row.instagramUrl || undefined,
          threadsUrl: row.threadsUrl || undefined,
          tiktokUrl: row.tiktokUrl || undefined,
          githubUrl: row.githubUrl || undefined,
          siteTitle: row.siteTitle || DEFAULT_SITE_SETTINGS.siteTitle,
          siteDescription:
            row.siteDescription || DEFAULT_SITE_SETTINGS.siteDescription,
          defaultOgImage: row.defaultOgImage,
        };
      });
  }

  return cachedSettings;
}
