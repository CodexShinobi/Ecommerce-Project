const Field = ({ label, name, hint, className = "", ...props }) => (
  <div className={className}>
    <label htmlFor={name} className="mb-1.5 block font-medium">{label}</label>
    <input id={name} name={name} required className="field" aria-describedby={hint && `${name}-hint`} {...props} />
    {hint && <p id={`${name}-hint`} className="mt-1.5 text-sm text-soft">{hint}</p>}
  </div>
);

export default Field;
