import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";

import LoginRouter from "./routers/LoginRouter";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={LoginRouter} />
  </StrictMode>
);