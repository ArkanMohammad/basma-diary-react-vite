import {
  createBrowserRouter,
  Navigate,
} from "react-router-dom";

import AuthLayout from "../components/Auth/AuthLayout/AuthLayout";
import Login from "../pages/Login/Login";
import SignUp from "../pages/SignUp/SignUp";

const LoginRouter = createBrowserRouter([
  {
    element: <AuthLayout />,

    children: [
      {
        path: "/",
        element: <Navigate to="/login" replace />,
      },
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/signup",
        element: <SignUp />,
      },
      {
        path: "*",
        element: <Navigate to="/login" replace />,
      },
    ],
  },
]);

export default LoginRouter;