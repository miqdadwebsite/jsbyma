/**
 * Migrasi konten Markdown/MDX lama (scripts/legacy-content/) & aset gambar (src/assets/)
 * ke database Sanity CMS (Content Lake).
 *
 * Cara pakai:
 *   1. Isi PUBLIC_SANITY_PROJECT_ID, PUBLIC_SANITY_DATASET, dan SANITY_API_TOKEN (Editor/Admin) di .env
 *   2. Jalankan: npm run migrate:sanity
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createClient } from "@sanity/client";

function loadDotEnv() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadDotEnv();

const projectId = process.env.PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.PUBLIC_SANITY_DATASET || "production";
const token = process.env.SANITY_API_TOKEN;

if (!projectId || !token) {
  console.error(
    "Error: PUBLIC_SANITY_PROJECT_ID dan SANITY_API_TOKEN harus diisi di .env sebelum menjalankan migrasi.",
  );
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: "2026-01-01",
  token,
  useCdn: false,
});

const keyGen = () => crypto.randomBytes(6).toString("hex");
const uploadedAssets = new Map();

async function uploadAsset(filePath) {
  const resolved = path.resolve(filePath);
  if (!fs.existsSync(resolved)) {
    console.warn(`  [warn] File gambar tidak ditemukan: ${resolved}`);
    return undefined;
  }
  if (uploadedAssets.has(resolved)) {
    return uploadedAssets.get(resolved);
  }
  const stream = fs.createReadStream(resolved);
  const asset = await client.assets.upload("image", stream, {
    filename: path.basename(resolved),
  });
  const ref = {
    _type: "image",
    asset: {
      _type: "reference",
      _ref: asset._id,
    },
  };
  uploadedAssets.set(resolved, ref);
  console.log(`  [img] Uploaded ${path.relative(process.cwd(), resolved)} -> ${asset._id}`);
  return ref;
}

function resolveLegacyAssetPath(relPath) {
  // "../../assets/..." -> "src/assets/..."
  const cleaned = relPath.replace(/^(\.\.\/)+assets\//, "src/assets/");
  return path.resolve(process.cwd(), cleaned);
}

const MONTH_MAP = {
  januari: "Jan",
  februari: "Feb",
  maret: "Mar",
  april: "Apr",
  mei: "May",
  juni: "Jun",
  juli: "Jul",
  agustus: "Aug",
  september: "Sep",
  oktober: "Oct",
  november: "Nov",
  desember: "Dec",
  sept: "Sep",
};

function parseDateSafe(val) {
  if (!val) return new Date().toISOString();
  let normalized = String(val).trim();
  for (const [id, en] of Object.entries(MONTH_MAP)) {
    normalized = normalized.replace(new RegExp(`\\b${id}\\b`, "gi"), en);
  }
  const d = new Date(normalized);
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: raw };
  const fmLines = match[1].split(/\r?\n/);
  const data = {};
  let currentKey = null;

  for (const line of fmLines) {
    const listMatch = line.match(/^\s*-\s+(.*)$/);
    if (listMatch && currentKey) {
      if (!Array.isArray(data[currentKey])) data[currentKey] = [];
      data[currentKey].push(stripQuotes(listMatch[1].trim()));
      continue;
    }

    const kvMatch = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (kvMatch) {
      const key = kvMatch[1];
      const val = kvMatch[2].trim();
      currentKey = key;
      if (val === "") {
        data[key] = [];
      } else if (val.startsWith("[") && val.endsWith("]")) {
        data[key] = val
          .slice(1, -1)
          .split(",")
          .map((s) => stripQuotes(s.trim()))
          .filter(Boolean);
      } else if (val === "true") {
        data[key] = true;
      } else if (val === "false") {
        data[key] = false;
      } else {
        data[key] = stripQuotes(val);
      }
    }
  }

  return { data, body: match[2] };
}

function stripQuotes(s) {
  if (
    (s.startsWith('"') && s.endsWith('"')) ||
    (s.startsWith("'") && s.endsWith("'"))
  ) {
    return s.slice(1, -1);
  }
  return s;
}

function parseInlineMarks(text) {
  const spans = [];
  const markDefs = [];
  // Match links [text](url), inline code `code`, bold **text**, italic *text*
  const tokenRegex =
    /(\[([^\]]+)\]\(([^)]+)\)|`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*)/g;
  let lastIdx = 0;
  let match;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIdx) {
      spans.push({
        _type: "span",
        _key: keyGen(),
        text: text.slice(lastIdx, match.index),
        marks: [],
      });
    }

    if (match[2] !== undefined && match[3] !== undefined) {
      const linkKey = keyGen();
      markDefs.push({
        _key: linkKey,
        _type: "link",
        href: match[3],
        openInNewTab: match[3].startsWith("http"),
      });
      spans.push({
        _type: "span",
        _key: keyGen(),
        text: match[2],
        marks: [linkKey],
      });
    } else if (match[4] !== undefined) {
      spans.push({
        _type: "span",
        _key: keyGen(),
        text: match[4],
        marks: ["code"],
      });
    } else if (match[5] !== undefined) {
      spans.push({
        _type: "span",
        _key: keyGen(),
        text: match[5],
        marks: ["strong"],
      });
    } else if (match[6] !== undefined) {
      spans.push({
        _type: "span",
        _key: keyGen(),
        text: match[6],
        marks: ["em"],
      });
    }

    lastIdx = tokenRegex.lastIndex;
  }

  if (lastIdx < text.length) {
    spans.push({
      _type: "span",
      _key: keyGen(),
      text: text.slice(lastIdx),
      marks: [],
    });
  }

  if (spans.length === 0) {
    spans.push({ _type: "span", _key: keyGen(), text: "", marks: [] });
  }

  return { children: spans, markDefs };
}

function makeBlock(text, style = "normal", listProps = {}) {
  const { children, markDefs } = parseInlineMarks(text);
  return {
    _type: "block",
    _key: keyGen(),
    style,
    markDefs,
    children,
    ...listProps,
  };
}

async function markdownToPortableText(md) {
  // Strip HTML comments
  const cleaned = md.replace(/<!--[\s\S]*?-->/g, "");
  const lines = cleaned.split(/\r?\n/);
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    const fenceMatch = trimmed.match(/^```([a-zA-Z0-9_-]*)/);
    if (fenceMatch) {
      const language = fenceMatch[1] || "text";
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      blocks.push({
        _type: "codeBlock",
        _key: keyGen(),
        language,
        code: codeLines.join("\n"),
      });
      continue;
    }

    // Horizontal rule
    if (trimmed === "---" || trimmed === "<hr>" || trimmed === "<hr />") {
      blocks.push({
        _type: "divider",
        _key: keyGen(),
        style: "default",
      });
      i++;
      continue;
    }

    // Image ![alt](src)
    const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      const alt = imgMatch[1];
      const imgPath = resolveLegacyAssetPath(imgMatch[2]);
      const uploaded = await uploadAsset(imgPath);
      if (uploaded) {
        blocks.push({
          ...uploaded,
          _key: keyGen(),
          ...(alt ? { alt } : {}),
        });
      }
      i++;
      continue;
    }

    // Headings (#, ##, ###, ####)
    const headingMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const style = level <= 2 ? "h2" : level === 3 ? "h3" : "h4";
      blocks.push(makeBlock(headingMatch[2], style));
      i++;
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push(makeBlock(quoteLines.join(" "), "blockquote"));
      continue;
    }

    // Bullet list
    if (/^[-*]\s+/.test(trimmed)) {
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        const itemText = lines[i].trim().replace(/^[-*]\s+/, "");
        blocks.push(
          makeBlock(itemText, "normal", { listItem: "bullet", level: 1 }),
        );
        i++;
      }
      continue;
    }

    // Numbered list
    if (/^\d+\.\s+/.test(trimmed)) {
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        const itemText = lines[i].trim().replace(/^\d+\.\s+/, "");
        blocks.push(
          makeBlock(itemText, "normal", { listItem: "number", level: 1 }),
        );
        i++;
      }
      continue;
    }

    // Skip JSX import/component tags from MDX (e.g. import HeaderLink ...)
    if (trimmed.startsWith("import ") || /^<\/?[A-Z]/.test(trimmed)) {
      i++;
      continue;
    }

    // Normal paragraph (collect consecutive non-special lines)
    const paraLines = [];
    while (i < lines.length) {
      const t = lines[i].trim();
      if (
        !t ||
        t.startsWith("```") ||
        t.startsWith("#") ||
        t.startsWith(">") ||
        t === "---" ||
        t === "<hr>" ||
        /^[-*]\s+/.test(t) ||
        /^\d+\.\s+/.test(t) ||
        /^!\[([^\]]*)\]\(([^)]+)\)$/.test(t)
      ) {
        break;
      }
      paraLines.push(t);
      i++;
    }

    if (paraLines.length > 0) {
      blocks.push(makeBlock(paraLines.join("\n"), "normal"));
    } else {
      i++;
    }
  }

  return blocks;
}

async function migrateBlogs() {
  const blogDir = path.resolve(process.cwd(), "scripts/legacy-content/blog");
  if (!fs.existsSync(blogDir)) return;

  const files = fs
    .readdirSync(blogDir)
    .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"));

  for (const file of files) {
    const slug = file.replace(/\.(md|mdx)$/, "");
    const raw = fs.readFileSync(path.join(blogDir, file), "utf8");
    const { data, body } = parseFrontmatter(raw);
    console.log(`Migrating blog: ${slug}`);

    const heroImage = data.heroImage
      ? await uploadAsset(resolveLegacyAssetPath(data.heroImage))
      : undefined;
    const portableBody = await markdownToPortableText(body);

    await client.createOrReplace({
      _id: `post-${slug}`,
      _type: "post",
      title: data.title || slug,
      slug: { _type: "slug", current: slug },
      description: data.description || "",
      category: data.category || "General",
      pubDate: parseDateSafe(data.pubDate),
      ...(data.updatedDate
        ? { updatedDate: parseDateSafe(data.updatedDate) }
        : {}),
      ...(heroImage ? { heroImage } : {}),
      body: portableBody,
    });
  }
}

async function migrateApps() {
  const appsDir = path.resolve(process.cwd(), "scripts/legacy-content/apps");
  if (!fs.existsSync(appsDir)) return;

  const files = fs
    .readdirSync(appsDir)
    .filter((f) => f.endsWith(".md") || f.endsWith(".mdx"));

  for (const file of files) {
    const slug = file.replace(/\.(md|mdx)$/, "");
    const raw = fs.readFileSync(path.join(appsDir, file), "utf8");
    const { data, body } = parseFrontmatter(raw);
    console.log(`Migrating app: ${slug}`);

    const heroImage = data.heroImage
      ? await uploadAsset(resolveLegacyAssetPath(data.heroImage))
      : undefined;

    const screenshots = [];
    if (Array.isArray(data.screenshots)) {
      for (const s of data.screenshots) {
        const up = await uploadAsset(resolveLegacyAssetPath(s));
        if (up) screenshots.push({ ...up, _key: keyGen() });
      }
    }

    const portableBody = await markdownToPortableText(body);

    await client.createOrReplace({
      _id: `app-${slug}`,
      _type: "app",
      title: data.title || slug,
      slug: { _type: "slug", current: slug },
      description: data.description || "",
      version: data.version || "1.0.0",
      category: data.category || "Utility",
      platform: Array.isArray(data.platform) ? data.platform : ["Windows"],
      ...(data.downloadUrl ? { downloadUrl: data.downloadUrl } : {}),
      downloadText: data.downloadText || "Download",
      ...(data.githubUrl || data.sourceUrl
        ? { githubUrl: data.githubUrl || data.sourceUrl }
        : {}),
      ...(data.size ? { size: data.size } : {}),
      pubDate: parseDateSafe(data.pubDate),
      ...(data.updatedDate
        ? { updatedDate: parseDateSafe(data.updatedDate) }
        : {}),
      isFree: data.isFree ?? true,
      isOpenSource: data.isOpenSource ?? false,
      featured: data.featured ?? false,
      ...(heroImage ? { heroImage } : {}),
      ...(screenshots.length > 0 ? { screenshots } : {}),
      body: portableBody,
    });
  }
}

async function migrateSiteSettings() {
  console.log("Migrating siteSettings (Profile, About Me & Social Media)...");
  const authorAvatar = await uploadAsset(
    path.resolve(process.cwd(), "src/assets/author-avatar.webp"),
  );
  const defaultOgImage = await uploadAsset(
    path.resolve(process.cwd(), "src/assets/blog-placeholder-1.webp"),
  );

  await client.createOrReplace({
    _id: "siteSettings",
    _type: "siteSettings",
    authorName: "Just Sharing by MA",
    siteShortName: "JSBYMA",
    copyrightName: "MA",
    ...(authorAvatar ? { authorAvatar } : {}),
    aboutTitle: "About Me",
    aboutDescription: "Sharing knowledge and insights",
    aboutCategory: "Personal",
    aboutPubDate: "2026-07-15T00:00:00.000Z",
    aboutBody: [
      makeBlock(
        "Hi, aku MA! Dan ini adalah tempatku sharing apapun, tujuannya adalah sebagai arsip pribadi sekaligus mungkin bisa bermanfaat buat temen-temen yang baca, blog ini juga aku buat untuk berlatih kemampuanku dalam menulis, jadi harap maklum kalo tulisannya masih berantakan ya :)",
        "normal",
      ),
    ],
    tiktokUrl: "https://www.tiktok.com/@just4sharing",
    siteTitle: "Just Sharing by MA",
    siteDescription:
      "Blog tips dan tutorial teknologi, software, dan solusi masalah sehari-hari. Temukan panduan praktis yang mudah dipahami",
    ...(defaultOgImage ? { defaultOgImage } : {}),
  });
}

async function main() {
  await migrateSiteSettings();
  await migrateBlogs();
  await migrateApps();
  console.log("Selesai! Semua data berhasil dimigrasi ke Sanity.");
}

main().catch((err) => {
  console.error("Migrasi gagal:", err);
  process.exit(1);
});
