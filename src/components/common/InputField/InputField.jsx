function InputField({
  id,
  label,
  type,
  name,
  value,
  onChange,
  placeholder,
  icon,
}) {
  return (
    <section className="formGroup">
      <label htmlFor={id}>
        {label}
      </label>

      <span className="inputWrapper">
        {icon}

        <input
          id={id}
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required
        />
      </span>
    </section>
  );
}

export default InputField;