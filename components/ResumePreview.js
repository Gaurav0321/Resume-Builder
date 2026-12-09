import { SECTION_TYPES } from "../lib/sectionTypes";
import { contactItems, entryParts, sectionHasContent } from "../lib/resumeUtils";
import { displayUrl } from "../lib/resumeUtils";

function Entry({ item, cfg }) {
  const { main, meta, dates, link, lines } = entryParts(item, cfg);
  if (!main && !meta && !dates && !link && lines.length === 0) return null;
  return (
    <div className="p-entry">
      {(main || dates) && (
        <div className="p-row">
          <b>{main}</b>
          {dates && <span className="p-date">{dates}</span>}
        </div>
      )}
      {meta && <div className="p-sub">{meta}</div>}
      {link && <div className="p-link">{displayUrl(link)}</div>}
      {lines.length > 0 && (
        <ul className="p-bullets">
          {lines.map((l, i) => <li key={i}>{l}</li>)}
        </ul>
      )}
    </div>
  );
}

export default function ResumePreview({ resume }) {
  const { basics, sections } = resume;
  const contact = contactItems(basics);
  const visible = sections.filter(sectionHasContent);

  return (
    <div className="paper-wrap">
      <div className="paper">
        <h1 className="p-name">{basics.name.trim() || "Your Name"}</h1>
        {basics.role.trim() && <div className="p-role">{basics.role}</div>}
        {contact.length > 0 && (
          <div className="p-contact">
            {contact.map((c, i) => <span key={i}>{c.text}</span>)}
          </div>
        )}

        {visible.length === 0 && (
          <p className="p-empty">Fill in the form and your resume appears here.</p>
        )}

        {visible.map((section) => {
          const cfg = SECTION_TYPES[section.type];
          return (
            <section className="p-sec" key={section.id}>
              <h2>{section.title}</h2>

              {cfg.kind === "text" && <p className="p-text">{section.content}</p>}

              {cfg.kind === "skills" &&
                section.items
                  .filter((s) => s.category.trim() || s.skills.trim())
                  .map((s) => (
                    <p className="p-skill" key={s.id}>
                      {s.category.trim() && <b>{s.category.trim()}: </b>}
                      {s.skills}
                    </p>
                  ))}

              {cfg.kind === "languages" && (
                <p>
                  {section.items
                    .filter((l) => l.language.trim())
                    .map((l) => `${l.language.trim()} (${l.level})`)
                    .join(", ")}
                </p>
              )}

              {cfg.kind === "bullets" && (
                <ul className="p-bullets">
                  {section.items.filter((b) => b.text.trim()).map((b) => (
                    <li key={b.id}>{b.text}</li>
                  ))}
                </ul>
              )}

              {cfg.kind === "entries" &&
                section.items.map((item) => <Entry key={item.id} item={item} cfg={cfg} />)}
            </section>
          );
        })}
      </div>
    </div>
  );
}