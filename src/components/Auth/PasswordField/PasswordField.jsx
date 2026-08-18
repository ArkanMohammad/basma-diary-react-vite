import { useState } from "react";
import { Eye, EyeOff, KeyRound } from "lucide-react";

/* Password Field Component */
function PasswordField({ value, onChange }) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="formGroup">
      {/* Label Header */}
      <label htmlFor="password">PASSWORD</label>
      {/* Input Field Container */}
      <div className="inputWrapper">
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

        {/* Visibility Toggle Button */}
        <button
          type="button"
          className="showPassword"
          onClick={() => setShowPassword(!showPassword)}
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? <EyeOff size={21} /> : <Eye size={21} />}
        </button>
      </div>

    </div>
  );
}

export default PasswordField;