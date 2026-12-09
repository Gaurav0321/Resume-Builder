// A label above an input, with an optional helper line underneath
export default function Field({ label, hint, required, optional, children }) {
  return (
    <label className="field">
      <span className="field-label">
        {label}
        {required && <span className="req">*</span>}
        {optional && <span className="opt">(optional)</span>}
      </span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}