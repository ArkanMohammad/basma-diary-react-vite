import { useNavigate } from "react-router-dom";

function AuthFooter({ type }) {
  const navigate = useNavigate();

  if (type === "login") {
    return (
      <footer className="signupText">
        <span>
          Don't have an account?
        </span>
        <button
          type="button"
          onClick={() => navigate("/signup")}
        >
          Sign up
        </button>
      </footer>
    );
  }
  // if (type === "signup") {
  return (
    <footer className="loginText">
      <span>
        Already have an account?
      </span>
      <button
        type="button"
        onClick={() => navigate("/login")}
      >
        Log in
      </button>
    </footer>
  );
}

export default AuthFooter;