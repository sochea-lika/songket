import { createHashRouter } from "react-router";
import App from "./App";
import Dashboard from "./Dashboard";

export const router = createHashRouter([
  { path: "/", Component: App },
  { path: "/dashboard", Component: Dashboard },
]);
