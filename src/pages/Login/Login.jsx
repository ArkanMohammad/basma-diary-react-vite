import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, Mail } from "lucide-react";

import AuthTabs from "../../components/Auth/AuthTabs/AuthTabs";
import AuthFooter from "../../components/Auth/AuthFooter/AuthFooter";
import InputField from "../../components/common/InputField/InputField";
import PasswordField from "../../components/Auth/PasswordField/PasswordField";
import "./Login.css";

/* Login Component */
function Login() {
  const navigate = useNavigate();
  /* Form State */
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  /* Check Authentication Status */
  const [alreadyLogged] = useState(() =>
    Boolean(localStorage.getItem("basma_user"))
  );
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
    /* Save User Session & Navigate to Discover Page */
    localStorage.setItem(
      "basma_user",
      JSON.stringify({ email: formData.email || "guest" })
    );
    navigate("/discover", { replace: true });
  };
  /* Redirect Active Users directly to Discover */
  if (alreadyLogged) return <Navigate to="/discover" replace />;

  return (
    <article className="loginContainer">
      {/* Header Section */}
      <header className="heading">
        <h2>Welcome back.</h2>
        <p>Sign in to your memory book.</p>
      </header>
      {/* Authentication Tabs */}
      <AuthTabs active="login" />
      {/* Login Form */}
      <form onSubmit={handleSubmit}>
        <fieldset>
          <legend className="srOnly">Login Information</legend>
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
          <button type="submit" className="loginButton">
            <span>Log In</span>
            <ArrowRight size={21} />
          </button>
        </fieldset>
      </form>
      {/* Footer Links */}
      <AuthFooter type="login" />
    </article>
  );
}

export default Login;