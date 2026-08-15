import { RouterProvider } from "react-router-dom";

import LoginRouter from "./routers/LoginRouter";

import "./App.css";
function App() {
  return <RouterProvider router={LoginRouter} />;
}

export default App;