import type { StructureResolver } from "sanity/structure";

const SINGLETON_TYPES = new Set(["siteSettings"]);

export const structure: StructureResolver = (S) =>
  S.list()
    .title("JSBYMA Dashboard")
    .items([
      S.listItem()
        .title("Profile, About Me & Pengaturan")
        .id("siteSettings")
        .child(
          S.document()
            .schemaType("siteSettings")
            .documentId("siteSettings")
            .title("Profile, About Me & Pengaturan"),
        ),
      S.divider(),
      ...S.documentTypeListItems().filter(
        (listItem) => !SINGLETON_TYPES.has(listItem.getId() || ""),
      ),
    ]);
