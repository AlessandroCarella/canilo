import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

/** Public-page shell: renders Navbar → Outlet → Footer in a min-height 100vh flex column. */
export default function Layout() {
  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <Navbar />
      <Outlet />
      <Footer />
    </div>
  );
}
