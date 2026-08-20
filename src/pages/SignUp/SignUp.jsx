import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Mail, User } from "lucide-react";

import { db, auth } from "../../services/firebase"; 
import { collection, query, where, getDocs, doc, setDoc } from "firebase/firestore";

import { createUserWithEmailAndPassword } from "firebase/auth";

import AuthTabs from "../../components/Auth/AuthTabs/AuthTabs";
import AuthFooter from "../../components/Auth/AuthFooter/AuthFooter";
import InputField from "../../components/common/InputField/InputField";
import PasswordField from "../../components/Auth/PasswordField/PasswordField";
import "./SignUp.css";

/* Sign Up Component */
function SignUp() {
  const navigate = useNavigate();
  /* Form State */
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  /* Handle Form Inputs Change */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  /* Handle Form Submission */
  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Sign Up Data:", formData);
    setError("");
    setLoading(true);
    try {
            // 1. فحص يدوي أولي للتأكد من أن الإيميل غير مستخدم في كولكشن الـ users
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", formData.email));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        setError("This email address is already registered.");
        setLoading(false);
        return;
      }
      // 2. إنشاء الحساب في الـ Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );
      const secureUser = userCredential.user;// يحتوي على الـ uid الفري

      //create a new user document in the users collection
            // if the emain not registered, add the new user to the database
      // 3. إنشاء مستند جديد في كولكشن users بحيث يكون معرف المستند (Doc ID) هو نفسه الـ uid الخاص بالـ Auth
        // 3. إدخال وحفظ البيانات داخل كولكشن الـ users باستخدام الـ uid كمفتاح للمستند

      await setDoc(doc(db, "users", secureUser.uid), {
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password, // يمكنكِ إبقاؤه أو حذفه لأن الـ Auth يحفظه مشفراً تلقائياً
        createdAt: new Date()
      });

      //saved the data user in the local storage
      localStorage.setItem(
        "basma_user",
        JSON.stringify({ 
          email: formData.email, 
          fullName: formData.fullName,
          id: secureUser.uid
        })
      );
      //navigate to the discover page
      navigate("/discover", { replace: true });

    } catch (err) {
      console.error("Firebase SignUp Error:", err);
      // التعامل مع أخطاء الـ Auth الشائعة مثل كلمة مرور قصيرة
      if (err.code === "auth/weak-password") {
        setError("Password should be at least 6 characters.");
      } else if (err.code === "auth/email-already-in-use") {
        setError("This email address is already in use.");
      } else {
        setError("An error occurred during account creation. Please try again.");
      }
    } finally {
      setLoading(false);
    }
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
        {/* display error message if exists in red color and bold font */}
        {error && <p className="authError" style={{ color: "#e63946", marginBottom: "15px", fontWeight: "600", fontSize: "14px" }}>{error}</p>}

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