import { useState } from "react";
import { ArrowRight, Mail, User } from "lucide-react";

import AuthTabs from "../../components/Auth/AuthTabs/AuthTabs";
import AuthFooter from "../../components/Auth/AuthFooter/AuthFooter";
import InputField from "../../components/common/InputField/InputField";
import PasswordField from "../../components/Auth/PasswordField/PasswordField";

import "./SignUp.css";

function SignUp() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    console.log("Sign Up Data:", formData);
  };

  return (
    <article className="loginContainer">

      <header className="heading">
        <h2>Create your account.</h2>           
      </header>

      <AuthTabs active="signup" />

      <form onSubmit={handleSubmit}>

        <fieldset>

          <legend className="srOnly">
            Create Account
          </legend>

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

          <button
            type="submit"
            className="createAccountButton"
          >
            <span>Create Account</span>

            <ArrowRight size={21} />
          </button>

        </fieldset>

      </form>

      <AuthFooter type="signup" />

    </article>
  );
}

export default SignUp;