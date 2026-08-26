import { BookOpen } from "lucide-react";
import { Outlet } from "react-router-dom";
import fingerprint from '../../../assets/fingerprint.svg';

import memoryImage from "../../../assets/memory.jpg";
import "./AuthLayout.css";

function AuthLayout() {
  return (
    <main className="loginPage">
      <section className="loginImageSide">
        <img
          className="loginBackgroundImage"
          src={memoryImage}
          alt=""
        />
        <span className="imageShade"></span>
        <header className="brand">
          <span className="brandIcon">
           <img src={fingerprint} alt="البصمة" width="120" height="120"/>
          </span>
          <h1>Basma</h1>
        </header>
        <article className="quote">
          <h2>
            Every moment leaves an
            <br />
            impact, and every
            <br />
            picture tells a story.
          </h2>
        </article>
      </section>
      {/* Right side of the page for login/signup forms */}
      <section className="loginFormSide">
        <Outlet />
      </section>
    </main>
  );
}

export default AuthLayout;