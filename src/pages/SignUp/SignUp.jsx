import { useState } from "react";
import { ArrowRight, Mail, User } from "lucide-react";

import AuthTabs from "../../components/Auth/AuthTabs/AuthTabs";
import AuthFooter from "../../components/Auth/AuthFooter/AuthFooter";
import InputField from "../../components/common/InputField/InputField";
import PasswordField from "../../components/Auth/PasswordField/PasswordField";
import "./SignUp.css";

/* Sign Up Component */
function SignUp() {
  /* Form State */
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  /* Handle Form Inputs Change */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  /* Handle Form Submission */
  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Sign Up Data:", formData);
  };

  return (
    <article className="loginContainer">
      {/* Header Section */}
      <header className="heading">
        <h2>Create your account.</h2>
      </header>
      {/* Authentication Tabs */}
      <AuthTabs active="signup" />
      {/* Sign Up Form */}
      <form onSubmit={handleSubmit}>
        <fieldset>
          <InputField
            id="fullName"
            label="FULL NAME"
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            placeholder="Enter your full name"
            icon={<User size={21} />}
          />

          <InputField
            id="email"
            label="EMAIL"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            icon={<Mail size={21} />}
          />

          <PasswordField
            value={formData.password}
            onChange={handleChange}
          />

          <button type="submit" className="createAccountButton">
            <span>Create Account</span>
            <ArrowRight size={21} />
          </button>
        </fieldset>
      </form>

      {/* Footer Links */}
      <AuthFooter type="signup" />
    </article>
  );
}

export default SignUp;