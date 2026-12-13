import { defineField, defineType } from "sanity";
import { richTextBlocks } from "./post";

export const appType = defineType({
  name: "app",
  title: "Apps & Tools",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Nama Aplikasi",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug (URL)",
      type: "slug",
      options: {
        source: "title",
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "description",
      title: "Deskripsi Singkat",
      type: "text",
      rows: 3,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "version",
      title: "Versi",
      type: "string",
      initialValue: "1.0.0",
    }),
    defineField({
      name: "category",
      title: "Kategori",
      type: "string",
      initialValue: "Utility",
    }),
    defineField({
      name: "platform",
      title: "Platform",
      type: "array",
      of: [{ type: "string" }],
      options: {
        list: [
          { title: "Windows", value: "Windows" },
          { title: "Mac", value: "Mac" },
          { title: "Linux", value: "Linux" },
          { title: "Android", value: "Android" },
          { title: "iOS", value: "iOS" },
          { title: "Web", value: "Web" },
        ],
      },
      initialValue: ["Windows"],
    }),
    defineField({
      name: "downloadUrl",
      title: "URL Download / Buka Aplikasi",
      type: "url",
    }),
    defineField({
      name: "downloadText",
      title: "Teks Tombol Download",
      type: "string",
      initialValue: "Download",
    }),
    defineField({
      name: "githubUrl",
      title: "URL GitHub / Source Code",
      type: "url",
    }),
    defineField({
      name: "size",
      title: "Ukuran File (contoh: 1 MB)",
      type: "string",
    }),
    defineField({
      name: "pubDate",
      title: "Tanggal Rilis",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "updatedDate",
      title: "Tanggal Diperbarui",
      type: "datetime",
    }),
    defineField({
      name: "isFree",
      title: "Gratis",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "isOpenSource",
      title: "Open Source",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "featured",
      title: "Featured",
      type: "boolean",
      initialValue: false,
    }),
    defineField({
      name: "appIcon",
      title: "Icon Aplikasi (opsional)",
      type: "image",
      options: { hotspot: true },
    }),
    defineField({
      name: "heroImage",
      title: "Gambar Banner / Hero",
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          type: "string",
          title: "Alt text",
        }),
      ],
    }),
    defineField({
      name: "screenshots",
      title: "Galeri Screenshots",
      type: "array",
      of: [
        {
          type: "image",
          options: { hotspot: true },
          fields: [
            defineField({
              name: "alt",
              type: "string",
              title: "Alt text",
            }),
          ],
        },
      ],
    }),
    defineField({
      name: "body",
      title: "Deskripsi Lengkap / Fitur / Cara Instal",
      type: "array",
      of: richTextBlocks,
    }),
  ],
  orderings: [
    {
      title: "Terbaru",
      name: "pubDateDesc",
      by: [{ field: "pubDate", direction: "desc" }],
    },
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "category",
      media: "heroImage",
    },
  },
});
