import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, Mail } from "lucide-react";

import { db } from "../../services/firebase"; 
import { collection, query, where, getDocs } from "firebase/firestore";

// Firebase Auth - login
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../services/firebase";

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
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  /* Check Authentication Status */
  const [alreadyLogged] = useState(() => Boolean(auth.currentUser));

  /* Handle Form Inputs Change */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };
  /* Handle Form Submission with Firebase */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
            // 1. تسجيل الدخول الآمن في نظام الحماية التابع لـ Firebase Auth أولاً
      const userCredential = await signInWithEmailAndPassword(auth, formData.email, formData.password);
      const secureUser = userCredential.user; // يحتوي على الـ uid الآمن والمشفر للمستخدم الحالي

      // search for the user document in the "users" collection based on the provided email
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", formData.email));
      const querySnapshot = await getDocs(q);

      // check if the email is registered
      if (querySnapshot.empty) {
        setError("User profile details not found.");
        setLoading(false);
        return;
      }

      //get the user document data from the query snapshot
      const userDoc = querySnapshot.docs[0].data();

      //check if the password matches
     // if (userDoc.password === formData.password) {
        /* Save User Session & Navigate to Discover Page */
        /* Save User Session & Navigate to Discover Page */
        localStorage.setItem(
          "basma_user",
          JSON.stringify({ 
            id: secureUser.uid, // نستخدم الـ uid الحقيقي والآمن كـ authorId
            email: userDoc.email,
            fullName: userDoc.fullName
          })
        );
      
        navigate("/discover", { replace: true });

    } catch (err) {
      console.error("Firebase Auth Error:", err);
      // التعامل الذكي مع أخطاء تسجيل الدخول
      if (err.code === "auth/wrong-password" || err.code === "auth/user-not-found" || err.code === "auth/invalid-credential") {
        setError("Incorrect email or password. Please try again.");
      } else {
        setError("Something went wrong. Please try again later.");
      }
    } finally {
      setLoading(false);
    }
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
     {/* display error message if exists in red color and bold font */}
          {error && <p className="authError" style={{ color: "#e63946", marginBottom: "15px", fontWeight: "600", fontSize: "14px" }}>{error}</p>}
          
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