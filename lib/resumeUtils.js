import { SECTION_TYPES } from "./sectionTypes";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "2023-01" -> "Jan 2023"
export function fmtMonth(v) {
  if (!v) return "";
  const [y, m] = v.split("-");
  return m ? `${MONTHS[Number(m) - 1]} ${y}` : y;
}

export function dateRange(item) {
  const start = fmtMonth(item.start);
  const end = item.current ? "Present" : fmtMonth(item.end);
  return [start, end].filter(Boolean).join(" – ");
}

export function bulletLines(text) {
  return (text || "")
    .split("\n")
    .map((l) => l.trim().replace(/^[•\-*–]\s*/, ""))
    .filter(Boolean);
}

export function toHref(url) {
  const u = url.trim();
  return /^https?:\/\//i.test(u) ? u : `https://${u}`;
}

export function displayUrl(url) {
  return url.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/$/, "");
}

// Contact line items in the order they appear under the name
export function contactItems(b) {
  const items = [];
  if (b.location?.trim()) items.push({ text: b.location.trim() });
  if (b.phone?.trim()) items.push({ text: b.phone.trim(), href: `tel:${b.phone.replace(/[^\d+]/g, "")}` });
  if (b.email?.trim()) items.push({ text: b.email.trim(), href: `mailto:${b.email.trim()}` });
  if (b.linkedin?.trim()) items.push({ text: displayUrl(b.linkedin), href: toHref(b.linkedin) });
  if (b.extraLink?.trim()) items.push({ text: displayUrl(b.extraLink), href: toHref(b.extraLink) });
  return items;
}

// Everything the preview and the PDF need to draw one entry
export function entryParts(item, cfg) {
  const title = (item.title || "").trim();
  const subtitle = (item.subtitle || "").trim();
  const location = (item.location || "").trim();
  const main = title || subtitle;
  const meta = [title ? subtitle : "", location].filter(Boolean).join(", ");
  let dates = "";
  if (cfg.fields.includes("date")) dates = fmtMonth(item.date);
  else if (cfg.fields.includes("dates")) dates = dateRange(item);
  const link = (item.link || "").trim();
  return { main, meta, dates, link, lines: bulletLines(item.bullets) };
}

function entryHasContent(i) {
  return [i.title, i.subtitle, i.location, i.link, i.bullets].some((v) => v && v.trim());
}

export function sectionHasContent(section) {
  const cfg = SECTION_TYPES[section.type];
  switch (cfg.kind) {
    case "text": return section.content.trim() !== "";
    case "skills": return section.items.some((i) => i.category.trim() || i.skills.trim());
    case "languages": return section.items.some((i) => i.language.trim());
    case "bullets": return section.items.some((i) => i.text.trim());
    default: return section.items.some(entryHasContent);
  }
}

export function pdfFileName(basics) {
  const base = (basics.name || "").trim().replace(/[^\w]+/g, "_").replace(/^_|_$/g, "");
  return `${base || "My"}_Resume.pdf`;
}