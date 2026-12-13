import { defineArrayMember, defineField, defineType } from "sanity";

export const richTextBlocks = [
  defineArrayMember({
    type: "block",
    styles: [
      { title: "Normal", value: "normal" },
      { title: "H2", value: "h2" },
      { title: "H3", value: "h3" },
      { title: "H4", value: "h4" },
      { title: "Quote", value: "blockquote" },
    ],
    lists: [
      { title: "Bullet", value: "bullet" },
      { title: "Numbered", value: "number" },
    ],
    marks: {
      decorators: [
        { title: "Bold", value: "strong" },
        { title: "Italic", value: "em" },
        { title: "Code", value: "code" },
        { title: "Underline", value: "underline" },
        { title: "Strike", value: "strike-through" },
      ],
      annotations: [
        {
          name: "link",
          type: "object",
          title: "Link",
          fields: [
            {
              name: "href",
              type: "url",
              title: "URL",
              validation: (Rule) =>
                Rule.uri({
                  scheme: ["http", "https", "mailto", "tel"],
                  allowRelative: true,
                }),
            },
            {
              name: "openInNewTab",
              type: "boolean",
              title: "Buka di tab baru",
              initialValue: true,
            },
          ],
        },
      ],
    },
  }),
  defineArrayMember({
    type: "image",
    options: { hotspot: true },
    fields: [
      defineField({
        name: "alt",
        type: "string",
        title: "Alt text",
      }),
      defineField({
        name: "caption",
        type: "string",
        title: "Caption (opsional)",
      }),
    ],
  }),
  defineArrayMember({
    name: "codeBlock",
    type: "object",
    title: "Code Block",
    fields: [
      defineField({
        name: "language",
        type: "string",
        title: "Bahasa",
        initialValue: "text",
      }),
      defineField({
        name: "code",
        type: "text",
        title: "Kode",
        rows: 6,
      }),
    ],
    preview: {
      select: { language: "language", code: "code" },
      prepare({ language, code }) {
        return {
          title: `Code (${language || "text"})`,
          subtitle: (code || "").slice(0, 60),
        };
      },
    },
  }),
  defineArrayMember({
    name: "divider",
    type: "object",
    title: "Garis Pemisah (HR)",
    fields: [
      defineField({
        name: "style",
        type: "string",
        initialValue: "default",
        hidden: true,
      }),
    ],
    preview: {
      prepare() {
        return { title: "── Garis Pemisah ──" };
      },
    },
  }),
];

export const postType = defineType({
  name: "post",
  title: "Blog Posts",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Judul Artikel",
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
      name: "category",
      title: "Kategori",
      type: "string",
      initialValue: "General",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "pubDate",
      title: "Tanggal Publikasi",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "updatedDate",
      title: "Tanggal Diperbarui (opsional)",
      type: "datetime",
    }),
    defineField({
      name: "heroImage",
      title: "Gambar Utama (Hero / Thumbnail)",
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
      name: "body",
      title: "Isi Artikel",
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
