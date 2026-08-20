import { createBrowserRouter, Navigate } from "react-router-dom";

/* Authentication Layout & Pages */
import AuthLayout from "../components/Auth/AuthLayout/AuthLayout";
import Login from "../pages/Login/Login";
import SignUp from "../pages/SignUp/SignUp";

/* Main Application Layout & Pages */
import MainLayout from "../components/layouts/MainLayout/MainLayout";
import Discover from "../pages/Discover/Discover";
import MyBook from "../pages/MyBook/MyBook";
import Favorites from "../pages/Favorites/Favorites";
import MyProfile from "../pages/MyProfile/MyProfile";
import AddMemory from "../pages/AddMemory/AddMemory";
import EditMemory from "../pages/EditMemory/EditMemory";

/* Application Router Configuration */
const Router = createBrowserRouter([
  /* Authentication Routes (Public) */
  {
    element: <AuthLayout />,
    children: [
      { path: "/", element: <Navigate to="/login" replace /> },
      { path: "/login", element: <Login /> },
      { path: "/signup", element: <SignUp /> },
    ],
  },

  /* Main Application Routes (Protected Layout with Bottom Navigation) */
  {
    element: <MainLayout />,
    children: [
      { path: "/discover", element: <Discover /> },
      { path: "/my-book", element: <MyBook /> },
      { path: "/favorites", element: <Favorites /> },
      { path: "/my-profile", element: <MyProfile /> },
      { path: "/add-memory", element: <AddMemory /> },
      { path: "/edit-memory/:id", element: <EditMemory /> }
    ],
  },

  /* Catch-all Fallback Route */
  { path: "*", element: <Navigate to="/login" replace /> },
]);

export default Router;