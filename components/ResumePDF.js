import { Document, Page, Text, View, Link, StyleSheet, Font } from "@react-pdf/renderer";
import { SECTION_TYPES } from "../lib/sectionTypes";
import {
  contactItems, entryParts, sectionHasContent, toHref, displayUrl,
} from "../lib/resumeUtils";

// Never split words with hyphens at line ends (ATS parsers hate this)
Font.registerHyphenationCallback((word) => [word]);

// Change this one value to re-theme the whole resume
const ACCENT = "#1f3a5f"; // deep navy. Try "#0f766e" (teal) or "#7c2d12" (brown)
const TEXT = "#1a1a1a";
const MUTED = "#4b5563";

const s = StyleSheet.create({
  page: {
    paddingTop: 34, paddingBottom: 34, paddingHorizontal: 42,
    fontFamily: "Helvetica", fontSize: 9.8, color: TEXT, lineHeight: 1.4,
  },

  /* Header */
  header: {
    paddingBottom: 8, marginBottom: 2,
    borderBottomWidth: 2, borderBottomColor: ACCENT,
  },
  // CHANGED: explicit lineHeight + marginBottom so the large name never
  // collides with the role line underneath it
  name: {
    fontSize: 25, fontFamily: "Helvetica-Bold", color: TEXT, letterSpacing: 0.3,
    lineHeight: 1.2, marginBottom: 3,
  },
  // CHANGED: marginTop 2 -> 0 (spacing now comes from name), added lineHeight
  role: {
    fontSize: 12.5, color: ACCENT, marginTop: 0,
    fontFamily: "Helvetica-Bold", lineHeight: 1.3,
  },
  contact: { fontSize: 9.3, color: MUTED, marginTop: 6, lineHeight: 1.5 },
  sep: { color: "#9ca3af" },
  link: { color: ACCENT, textDecoration: "none" },

  /* Sections */
  section: { marginTop: 11 },
  secTitle: {
    fontSize: 10.5, fontFamily: "Helvetica-Bold", color: ACCENT,
    letterSpacing: 1.2, paddingBottom: 2, marginBottom: 5,
    borderBottomWidth: 0.75, borderBottomColor: "#c7d0dc",
  },

  /* Entries */
  entry: { marginBottom: 7 },
  row: { flexDirection: "row", justifyContent: "space-between" },
  grow: { flex: 1 },
  title: { fontFamily: "Helvetica-Bold", fontSize: 10.3, color: TEXT },
  meta: { fontFamily: "Helvetica-Oblique", color: MUTED, marginTop: 0.5 },
  date: { fontSize: 9.3, color: MUTED, paddingLeft: 10 },

  /* Bullets */
  bulletRow: { flexDirection: "row", marginTop: 2, paddingLeft: 6 },
  dot: { width: 11, color: ACCENT },

  /* Skills */
  skill: { marginBottom: 2.5 },
  bold: { fontFamily: "Helvetica-Bold" },
});

function Bullets({ lines }) {
  return lines.map((text, i) => (
    <View key={i} style={s.bulletRow} wrap={false}>
      <Text style={s.dot}>•</Text>
      <Text style={s.grow}>{text}</Text>
    </View>
  ));
}

function Entry({ item, cfg }) {
  const { main, meta, dates, link, lines } = entryParts(item, cfg);
  if (!main && !meta && !dates && !link && lines.length === 0) return null;

  return (
    <View style={s.entry}>
      {/* Keep the title row together with the first bullet */}
      <View minPresenceAhead={30}>
        {(main || dates) && (
          <View style={s.row}>
            <Text style={[s.title, s.grow]}>{main}</Text>
            {dates ? <Text style={s.date}>{dates}</Text> : null}
          </View>
        )}
        {meta ? <Text style={s.meta}>{meta}</Text> : null}
        {link ? (
          <Text style={{ fontSize: 9.3 }}>
            <Link src={toHref(link)} style={s.link}>{displayUrl(link)}</Link>
          </Text>
        ) : null}
      </View>
      <Bullets lines={lines} />
    </View>
  );
}

export default function ResumePDF({ resume }) {
  const { basics, sections } = resume;
  const contact = contactItems(basics);
  const name = basics.name.trim() || "Resume";

  return (
    <Document title={`${name} - Resume`} author={name}>
      <Page size="A4" style={s.page}>
        {/* Header */}
        <View style={s.header}>
          <Text style={s.name}>{name}</Text>
          {basics.role.trim() ? <Text style={s.role}>{basics.role.trim()}</Text> : null}
          {contact.length > 0 && (
            <Text style={s.contact}>
              {contact.map((c, i) => (
                <Text key={i}>
                  {i > 0 ? <Text style={s.sep}>{"   |   "}</Text> : null}
                  {c.href ? <Link src={c.href} style={s.link}>{c.text}</Link> : c.text}
                </Text>
              ))}
            </Text>
          )}
        </View>

        {/* Sections */}
        {sections.filter(sectionHasContent).map((section) => {
          const cfg = SECTION_TYPES[section.type];
          return (
            <View key={section.id} style={s.section}>
              <Text style={s.secTitle} minPresenceAhead={50}>
                {section.title.toUpperCase()}
              </Text>

              {cfg.kind === "text" && <Text>{section.content.trim()}</Text>}

              {cfg.kind === "skills" &&
                section.items
                  .filter((k) => k.category.trim() || k.skills.trim())
                  .map((k) => (
                    <Text key={k.id} style={s.skill}>
                      {k.category.trim() ? <Text style={s.bold}>{k.category.trim()}: </Text> : null}
                      {k.skills.trim()}
                    </Text>
                  ))}

              {cfg.kind === "languages" && (
                <Text>
                  {section.items
                    .filter((l) => l.language.trim())
                    .map((l) => `${l.language.trim()} (${l.level})`)
                    .join("  •  ")}
                </Text>
              )}

              {cfg.kind === "bullets" && (
                <Bullets lines={section.items.map((b) => b.text.trim()).filter(Boolean)} />
              )}

              {cfg.kind === "entries" &&
                section.items.map((item) => <Entry key={item.id} item={item} cfg={cfg} />)}
            </View>
          );
        })}
      </Page>
    </Document>
  );
}
