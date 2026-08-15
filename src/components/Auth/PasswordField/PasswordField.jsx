import { useState } from "react";
import { Eye, EyeOff, KeyRound } from "lucide-react";

function PasswordField({
  value,
  onChange,
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <section className="formGroup">
      <label htmlFor="password">
        PASSWORD
      </label>

      <span className="inputWrapper">
        <KeyRound size={21} />

        <input
          id="password"
          type={showPassword ? "text" : "password"}
          name="password"
          value={value}
          onChange={onChange}
          placeholder="Enter your password"
          required
        />

        <button
          type="button"
          className="showPassword"
          onClick={() => setShowPassword(!showPassword)}
          aria-label={
            showPassword
              ? "Hide password"
              : "Show password"
          }
        >
          {showPassword ? (
            <EyeOff size={21} />
          ) : (
            <Eye size={21} />
          )}
        </button>
      </span>
    </section>
  );
}

export default PasswordField;