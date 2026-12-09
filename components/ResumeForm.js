"use client";

import { useState } from "react";
import Field from "./Field";
import SectionEditor from "./SectionEditor";
import { PlusIcon } from "./Icons";
import { SECTION_TYPES } from "../lib/sectionTypes";

export default function ResumeForm({
  resume, setBasics, updateSection, addSection, removeSection, moveSection,
}) {
  const { basics, sections } = resume;
  const [type, setType] = useState("customEntries");
  const [title, setTitle] = useState("");

  const bind = (f) => ({
    className: "input",
    value: basics[f],
    onChange: (e) => setBasics(f, e.target.value),
  });

  const entries = Object.entries(SECTION_TYPES);

  return (
    <div className="editor">
      {/* Personal details */}
      <div className="card">
        <div>
          <h2 className="card-title">Personal Details</h2>
          <p className="card-sub">This appears at the top of your resume.</p>
        </div>
        <div className="grid-2">
          <Field label="Full Name" required hint="Your name exactly as it should appear.">
            <input type="text" {...bind("name")} />
          </Field>
          <Field label="Job Role" required hint="The role you are applying for, e.g. Full Stack Developer.">
            <input type="text" {...bind("role")} />
          </Field>
          <Field label="Location" required hint="City and country, e.g. Pune, India.">
            <input type="text" {...bind("location")} />
          </Field>
          <Field label="Phone Number" required hint="Include the country code.">
            <input type="tel" {...bind("phone")} />
          </Field>
          <Field label="Email Address" required hint="Use a professional email address.">
            <input type="email" {...bind("email")} />
          </Field>
          <Field label="LinkedIn Profile" required hint="Paste your profile link.">
            <input type="text" {...bind("linkedin")} />
          </Field>
        </div>
        <Field label="Additional Link" optional hint="GitHub, portfolio or personal website.">
          <input type="text" {...bind("extraLink")} />
        </Field>
      </div>

      {/* Sections */}
      {sections.map((section, index) => (
        <SectionEditor
          key={section.id}
          section={section}
          index={index}
          count={sections.length}
          onChange={(changes) => updateSection(section.id, changes)}
          onRemove={() => removeSection(section.id)}
          onMove={(dir) => moveSection(section.id, dir)}
        />
      ))}

      {/* Add a new section */}
      <div className="card">
        <div>
          <h2 className="card-title">Add Another Section</h2>
          <p className="card-sub">Type your own heading and choose how the section should work.</p>
        </div>
        <div className="grid-2">
          <Field label="Section Heading" hint="e.g. Awards, Volunteering, Publications.">
            <input
              type="text" className="input" value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Field>
          <Field label="Section Type" hint="Entries with dates have month pickers.">
            <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
              <optgroup label="Custom sections">
                {entries.filter(([, c]) => c.group === "custom").map(([k, c]) => (
                  <option key={k} value={k}>{c.label}</option>
                ))}
              </optgroup>
              <optgroup label="Standard sections">
                {entries.filter(([, c]) => c.group === "standard").map(([k, c]) => (
                  <option key={k} value={k}>{c.label}</option>
                ))}
              </optgroup>
            </select>
          </Field>
        </div>
        <button
          className="btn btn-primary"
          style={{ width: "fit-content" }}
          onClick={() => { addSection(type, title); setTitle(""); }}
        >
          <PlusIcon /> Add section
        </button>
      </div>
    </div>
  );
}