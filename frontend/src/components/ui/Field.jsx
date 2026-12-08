// A labelled form control. Pass `as="textarea"` or `as="select"` (with children options) for other controls.
export default function Field({ label, as: Control = 'input', className = '', children, ...props }) {
  return (
    <label className={`block ${className}`}>
      <span className="label">{label}{props.required && <span className="text-accent"> *</span>}</span>
      <Control className="input" {...props}>{children}</Control>
    </label>
  );
}
