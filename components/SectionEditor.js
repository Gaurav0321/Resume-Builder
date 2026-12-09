"use client";

import { useState } from "react";
import Field from "./Field";
import { TrashIcon, PlusIcon, ArrowUpIcon, ArrowDownIcon, ChevronIcon } from "./Icons";
import { SECTION_TYPES, LANGUAGE_LEVELS, newItem } from "../lib/sectionTypes";

/* ---------- One entry (job, project, degree, certificate...) ---------- */
function EntryForm({ item, cfg, patch }) {
  const has = (f) => cfg.fields.includes(f);
  const L = cfg.labels;
  const bind = (f) => ({
    className: "input",
    value: item[f],
    onChange: (e) => patch({ [f]: e.target.value }),
  });

  return (
    <>
      <div className="grid-2">
        {has("title") && (
          <Field label={L.title}>
            <input type="text" {...bind("title")} />
          </Field>
        )}
        {has("subtitle") && (
          <Field label={L.subtitle}>
            <input type="text" {...bind("subtitle")} />
          </Field>
        )}
        {has("location") && (
          <Field label={L.location || "Location"} optional>
            <input type="text" {...bind("location")} />
          </Field>
        )}
        {has("date") && (
          <Field label={L.date}>
            <input type="month" {...bind("date")} />
          </Field>
        )}
      </div>

      {has("dates") && (
        <>
          <div className="grid-2">
            <Field label="Start Date">
              <input type="month" {...bind("start")} />
            </Field>
            <Field label="End Date">
              <input type="month" {...bind("end")} disabled={item.current} />
            </Field>
          </div>
          <label className="check">
            <input
              type="checkbox"
              checked={item.current}
              onChange={(e) => patch({ current: e.target.checked, end: e.target.checked ? "" : item.end })}
            />
            {cfg.currentLabel || "Ongoing / Present"}
          </label>
        </>
      )}

      {has("link") && (
        <Field label={L.link || "Link"} optional hint="Paste the full web address.">
          <input type="text" {...bind("link")} />
        </Field>
      )}

      {has("bullets") && (
        <Field label={L.bullets} hint={cfg.bulletsHint}>
          <textarea rows={4} {...bind("bullets")} />
        </Field>
      )}
    </>
  );
}

/* ---------- The whole section ---------- */
export default function SectionEditor({ section, index, count, onChange, onRemove, onMove }) {
  const cfg = SECTION_TYPES[section.type];
  const [open, setOpen] = useState(true);

  const patchItem = (id, changes) =>
    onChange({ items: section.items.map((it) => (it.id === id ? { ...it, ...changes } : it)) });
  const removeItem = (id) => onChange({ items: section.items.filter((it) => it.id !== id) });
  const addItem = () => onChange({ items: [...section.items, newItem(cfg.kind)] });

  function confirmRemove() {
    if (window.confirm(`Remove the "${section.title}" section?`)) onRemove();
  }

  return (
    <div className="card">
      {/* Header */}
      <div className="sec-head">
        <button
          className="icon-btn"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Collapse section" : "Expand section"}
          title={open ? "Collapse" : "Expand"}
        >
          <ChevronIcon className={"chev" + (open ? "" : " closed")} />
        </button>
        <input
          className="title-input"
          value={section.title}
          onChange={(e) => onChange({ title: e.target.value })}
          aria-label="Section heading"
          title="Click to rename this section heading"
        />
        <button className="icon-btn" disabled={index === 0} onClick={() => onMove(-1)} aria-label="Move up" title="Move up">
          <ArrowUpIcon />
        </button>
        <button className="icon-btn" disabled={index === count - 1} onClick={() => onMove(1)} aria-label="Move down" title="Move down">
          <ArrowDownIcon />
        </button>
        <button className="icon-btn danger" onClick={confirmRemove} aria-label="Remove section" title="Remove section">
          <TrashIcon />
        </button>
      </div>

      {open && (
        <div className="sec-body">
          {/* Plain text */}
          {cfg.kind === "text" && (
            <Field label="Content" hint={cfg.hint}>
              <textarea
                className="input"
                rows={5}
                value={section.content}
                onChange={(e) => onChange({ content: e.target.value })}
              />
            </Field>
          )}

          {/* Skills */}
          {cfg.kind === "skills" && (
            <>
              <div className="hint-box">
                Group your skills by category. Example: <b>Category</b> = Frontend, <b>Skills</b> = React, Next.js, Tailwind CSS
              </div>
              {section.items.map((item) => (
                <div className="row-inline" key={item.id}>
                  <Field label="Category">
                    <input
                      type="text" className="input" value={item.category}
                      onChange={(e) => patchItem(item.id, { category: e.target.value })}
                    />
                  </Field>
                  <Field label="Skills (separate with commas)">
                    <input
                      type="text" className="input" value={item.skills}
                      onChange={(e) => patchItem(item.id, { skills: e.target.value })}
                    />
                  </Field>
                  <button className="icon-btn danger" onClick={() => removeItem(item.id)} aria-label="Delete skill group" title="Delete">
                    <TrashIcon />
                  </button>
                </div>
              ))}
              <button className="btn btn-soft" onClick={addItem}><PlusIcon /> Add skill group</button>
            </>
          )}

          {/* Languages */}
          {cfg.kind === "languages" && (
            <>
              {section.items.map((item) => (
                <div className="row-inline" key={item.id}>
                  <Field label="Language">
                    <input
                      type="text" className="input" value={item.language}
                      onChange={(e) => patchItem(item.id, { language: e.target.value })}
                    />
                  </Field>
                  <Field label="Proficiency">
                    <select
                      className="input" value={item.level}
                      onChange={(e) => patchItem(item.id, { level: e.target.value })}
                    >
                      {LANGUAGE_LEVELS.map((l) => <option key={l}>{l}</option>)}
                    </select>
                  </Field>
                  <button className="icon-btn danger" onClick={() => removeItem(item.id)} aria-label="Delete language" title="Delete">
                    <TrashIcon />
                  </button>
                </div>
              ))}
              <button className="btn btn-soft" onClick={addItem}><PlusIcon /> Add language</button>
            </>
          )}

          {/* Bullet list */}
          {cfg.kind === "bullets" && (
            <>
              {section.items.map((item, i) => (
                <div className="row-inline" key={item.id}>
                  <Field label={`${cfg.bulletLabel} ${i + 1}`}>
                    <input
                      type="text" className="input" value={item.text}
                      onChange={(e) => patchItem(item.id, { text: e.target.value })}
                    />
                  </Field>
                  <button className="icon-btn danger" onClick={() => removeItem(item.id)} aria-label="Delete point" title="Delete">
                    <TrashIcon />
                  </button>
                </div>
              ))}
              <button className="btn btn-soft" onClick={addItem}><PlusIcon /> {cfg.addLabel}</button>
            </>
          )}

          {/* Entries with dates */}
          {cfg.kind === "entries" && (
            <>
              {section.items.map((item, i) => (
                <div className="entry" key={item.id}>
                  <div className="entry-head">
                    <span className="entry-index">{cfg.entryName} {i + 1}</span>
                    <button className="icon-btn danger" onClick={() => removeItem(item.id)} aria-label="Delete entry" title="Delete entry">
                      <TrashIcon />
                    </button>
                  </div>
                  <EntryForm item={item} cfg={cfg} patch={(c) => patchItem(item.id, c)} />
                </div>
              ))}
              <button className="btn btn-soft" onClick={addItem}><PlusIcon /> {cfg.addLabel}</button>
            </>
          )}
        </div>
      )}
    </div>
  );
}