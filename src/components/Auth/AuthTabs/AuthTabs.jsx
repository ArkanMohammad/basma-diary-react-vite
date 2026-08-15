import { useNavigate } from "react-router-dom";

function AuthTabs({ active }) {
  const navigate = useNavigate();

  return (
    <nav className="authTabs">

      <button
        type="button"
        className={
          active === "login"
            ? "activeTab"
            : "inactiveTab"
        }
        onClick={() => navigate("/login")}
      >
        Log In
      </button>

      <button
        type="button"
        className={
          active === "signup"
            ? "activeTab"
            : "inactiveTab"
        }
        onClick={() => navigate("/signup")}
      >
        Sign Up
      </button>

    </nav>
  );
}

export default AuthTabs;