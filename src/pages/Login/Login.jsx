import { useState } from "react";
import { ArrowRight, Mail } from "lucide-react";

import AuthTabs from "../../components/Auth/AuthTabs/AuthTabs";
import AuthFooter from "../../components/Auth/AuthFooter/AuthFooter";
import InputField from "../../components/common/InputField/InputField";
import PasswordField from "../../components/Auth/PasswordField/PasswordField";

import "./Login.css";

function Login() {
  const [formData, setFormData] = useState({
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

    console.log("Login Data:", formData);
  };

  return (
    <article className="loginContainer">

      <header className="heading">
        <h2>Welcome back.</h2>

        <p>
          Sign in to your memory book.
        </p>
      </header>

      <AuthTabs active="login" />

      <form onSubmit={handleSubmit}>

        <fieldset>

          <legend className="srOnly">
            Login Information
          </legend>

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
            className="loginButton"
          >
            <span>Log In</span>

            <ArrowRight size={21} />
          </button>

        </fieldset>

      </form>

      <AuthFooter type="login" />

    </article>
  );
}

export default Login;