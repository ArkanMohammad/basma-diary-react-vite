import { Navigate, NavLink, Outlet, useNavigate} from "react-router-dom";
import { BookOpen, Plus, Search, Star, User, LogOut } from "lucide-react";
import fingerprint from '../../../assets/fingerprint.svg';
import { signOut } from "firebase/auth";
import { auth } from "../../../services/firebase";
import { useContext } from "react";
import { AuthContext } from "../../../hooks/AuthContext";

import "./MainLayout.css";

function MainLayout() {
  const navigate = useNavigate();
  const { user, authLoading, logoutUser } = useContext(AuthContext);

  const handleLogout = async () => {
  try {
    await signOut(auth);
    logoutUser();
    navigate("/login", { replace: true });
  } catch (error) {
    console.error("Error signing out:", error);
  }
  };

  if (authLoading) return null;
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="mainLayout">
     {/* <AnimatedBackground />*/}
      <header className="appHeader">
        <NavLink to="/" className="logo">
<div className="logo-box">
   <img src={fingerprint} alt="البصمة" width="100" height="100"/>
</div>



          <div className="logoTextWrapper">
            <strong>Basma</strong>
            <span className="logo-tagline">• Captured moments, lasting emotions.</span>
          </div>
        </NavLink>

        <button 
          className="logoutButton" 
          type="button"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          <span>Log Out</span>
        </button>
      </header>

      <main className="appMain">
        <Outlet />
      </main>

      <nav className="bottomNav">
        <NavLink to="/discover" 
          className={({ isActive }) => "navItem" + (isActive ? " active" : "")}>
          <Search size={21} /><small>Discover</small>
        </NavLink>

        <NavLink to="/my-book" 
          className={({ isActive }) => "navItem" + (isActive ? " active" : "")}>
          <BookOpen size={21} /><small>My Book</small>
        </NavLink>

        <button className="addButton" type="button" aria-label="Add memory"
        onClick={() => navigate("/add-memory")}>
          <Plus size={26} />
        </button>

        <NavLink to="/favorites" 
          className={({ isActive }) => "navItem" + (isActive ? " active" : "")}>
          <Star size={21} /><small>Favorites</small>
        </NavLink>

        <NavLink to="/my-profile" 
          className={({ isActive }) => "navItem" + (isActive ? " active" : "")}>
          <User size={21} /><small>My Profile</small>
        </NavLink>
      </nav>
    </div>
  );
}

export default MainLayout;