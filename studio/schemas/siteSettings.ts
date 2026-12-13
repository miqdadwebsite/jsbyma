import { defineField, defineType } from "sanity";
import { richTextBlocks } from "./post";

export const siteSettingsType = defineType({
  name: "siteSettings",
  title: "Profile, About Me & Pengaturan",
  type: "document",
  groups: [
    { name: "profile", title: "Profile & Brand", default: true },
    { name: "about", title: "Halaman About Me" },
    { name: "social", title: "Media Sosial" },
    { name: "seo", title: "SEO & Metadata" },
  ],
  fields: [
    // Profile & Brand
    defineField({
      name: "authorName",
      title: "Nama Penulis / Brand",
      type: "string",
      group: "profile",
      initialValue: "Just Sharing by MA",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "siteShortName",
      title: "Nama Singkat di Header Navbar",
      type: "string",
      group: "profile",
      initialValue: "JSBYMA",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "authorAvatar",
      title: "Foto Profil (Blog & About Me)",
      type: "image",
      group: "profile",
      options: { hotspot: true },
    }),
    defineField({
      name: "copyrightName",
      title: "Nama di Copyright Footer",
      type: "string",
      group: "profile",
      initialValue: "MA",
    }),

    // About Me
    defineField({
      name: "aboutTitle",
      title: "Judul Halaman About Me",
      type: "string",
      group: "about",
      initialValue: "About Me",
    }),
    defineField({
      name: "aboutDescription",
      title: "Subjudul / Deskripsi About Me",
      type: "string",
      group: "about",
      initialValue: "Sharing knowledge and insights",
    }),
    defineField({
      name: "aboutCategory",
      title: "Tag Kategori About Me",
      type: "string",
      group: "about",
      initialValue: "Personal",
    }),
    defineField({
      name: "aboutPubDate",
      title: "Tanggal About Me",
      type: "datetime",
      group: "about",
      initialValue: "2026-07-15T00:00:00.000Z",
    }),
    defineField({
      name: "aboutHeroImage",
      title: "Gambar Cover About Me (opsional)",
      type: "image",
      group: "about",
      options: { hotspot: true },
    }),
    defineField({
      name: "aboutBody",
      title: "Konten About Me",
      type: "array",
      group: "about",
      of: richTextBlocks,
    }),

    // Social Media
    defineField({
      name: "youtubeUrl",
      title: "URL YouTube",
      type: "url",
      group: "social",
      description: "Kosongkan jika belum ada / ingin disembunyikan.",
    }),
    defineField({
      name: "instagramUrl",
      title: "URL Instagram",
      type: "url",
      group: "social",
    }),
    defineField({
      name: "threadsUrl",
      title: "URL Threads",
      type: "url",
      group: "social",
    }),
    defineField({
      name: "tiktokUrl",
      title: "URL TikTok",
      type: "url",
      group: "social",
    }),
    defineField({
      name: "githubUrl",
      title: "URL GitHub (opsional)",
      type: "url",
      group: "social",
    }),

    // SEO & Metadata
    defineField({
      name: "siteTitle",
      title: "Site Title",
      type: "string",
      group: "seo",
      initialValue: "Just Sharing by MA",
    }),
    defineField({
      name: "siteDescription",
      title: "Site Description",
      type: "text",
      rows: 3,
      group: "seo",
      initialValue:
        "Blog tips dan tutorial teknologi, software, dan solusi masalah sehari-hari. Temukan panduan praktis yang mudah dipahami",
    }),
    defineField({
      name: "defaultOgImage",
      title: "Default Open Graph Image (Social Share)",
      type: "image",
      group: "seo",
      options: { hotspot: true },
    }),
  ],
  preview: {
    prepare() {
      return {
        title: "Profile, About Me & Pengaturan Situs",
      };
    },
  },
});
