export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export const LANGUAGE_LEVELS = ["Native", "Fluent", "Professional", "Intermediate", "Basic"];

// kind: text | skills | entries | bullets | languages
export const SECTION_TYPES = {
  summary: {
    label: "Professional Summary",
    kind: "text",
    group: "standard",
    hint: "Write 2-3 lines covering your experience, key strengths and the role you want.",
  },
  skills: {
    label: "Technical Skills",
    kind: "skills",
    group: "standard",
    count: 3,
  },
  experience: {
    label: "Professional Experience",
    kind: "entries",
    group: "standard",
    count: 2,
    entryName: "Position",
    addLabel: "Add position",
    currentLabel: "I currently work here",
    fields: ["title", "subtitle", "location", "dates", "bullets"],
    labels: { title: "Job Title", subtitle: "Company Name", bullets: "Responsibilities & Achievements" },
    bulletsHint: "One point per line. Start with an action verb and add numbers where you can (e.g. 'Reduced load time by 40%').",
  },
  projects: {
    label: "Key Projects",
    kind: "entries",
    group: "standard",
    count: 2,
    entryName: "Project",
    addLabel: "Add project",
    currentLabel: "This project is ongoing",
    fields: ["title", "subtitle", "link", "dates", "bullets"],
    labels: { title: "Project Name", subtitle: "Tech Stack", link: "Project Link", bullets: "What you built & the impact" },
    bulletsHint: "One point per line. Explain what the project does and what you personally built.",
  },
  education: {
    label: "Education",
    kind: "entries",
    group: "standard",
    count: 2,
    entryName: "Education",
    addLabel: "Add education",
    currentLabel: "I am currently studying here",
    fields: ["title", "subtitle", "location", "dates", "bullets"],
    labels: { title: "Degree / Course", subtitle: "College / University", bullets: "Grade, coursework or highlights" },
    bulletsHint: "Optional. One point per line (e.g. 'CGPA: 8.5/10').",
  },
  achievements: {
    label: "Achievements",
    kind: "bullets",
    group: "standard",
    count: 3,
    bulletLabel: "Achievement",
    addLabel: "Add achievement",
  },
  certifications: {
    label: "Certifications",
    kind: "entries",
    group: "standard",
    count: 2,
    entryName: "Certification",
    addLabel: "Add certification",
    fields: ["title", "subtitle", "date", "link"],
    labels: { title: "Certification Name", subtitle: "Issuing Organisation", date: "Date Earned", link: "Credential Link" },
  },
  languages: {
    label: "Languages",
    kind: "languages",
    group: "standard",
    count: 2,
  },
  customText: {
    label: "Plain text section",
    kind: "text",
    group: "custom",
    defaultTitle: "Additional Information",
    hint: "Write anything you want to show under this heading.",
  },
  customEntries: {
    label: "Entries with dates",
    kind: "entries",
    group: "custom",
    defaultTitle: "Additional Section",
    count: 2,
    entryName: "Entry",
    addLabel: "Add entry",
    currentLabel: "Ongoing / Present",
    fields: ["title", "subtitle", "location", "dates", "bullets"],
    labels: { title: "Heading", subtitle: "Sub-heading", bullets: "Details" },
    bulletsHint: "One point per line (optional).",
  },
  customBullets: {
    label: "Bullet points",
    kind: "bullets",
    group: "custom",
    defaultTitle: "Additional Points",
    count: 3,
    bulletLabel: "Point",
    addLabel: "Add bullet point",
  },
};

export function newItem(kind) {
  const id = uid();
  switch (kind) {
    case "skills":
      return { id, category: "", skills: "" };
    case "languages":
      return { id, language: "", level: "Fluent" };
    case "bullets":
      return { id, text: "" };
    default:
      return {
        id, title: "", subtitle: "", location: "",
        start: "", end: "", current: false, date: "", link: "", bullets: "",
      };
  }
}

export function newSection(type, title) {
  const cfg = SECTION_TYPES[type];
  const count = cfg.kind === "text" ? 0 : cfg.count || 2;
  return {
    id: uid(),
    type,
    title: (title && title.trim()) || cfg.defaultTitle || cfg.label,
    content: "",
    items: Array.from({ length: count }, () => newItem(cfg.kind)),
  };
}

export function createDefaultResume() {
  return {
    basics: { name: "", role: "", location: "", phone: "", email: "", linkedin: "", extraLink: "" },
    sections: [
      "summary", "skills", "experience", "projects",
      "education", "achievements", "certifications", "languages",
    ].map((t) => newSection(t)),
  };
}