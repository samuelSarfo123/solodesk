import { useState } from "react";
import Header from "./Header"
import { Outlet } from "react-router-dom"
import Sidebar from "./Sidebar";
import "./layout.css"

export default function MainLayout() {
     const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    return (
    <div className={`main-layout ${
     isSidebarOpen ? "main-layout--sidebar-open" : ""
     }`}>
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      <div className="main-content">
        <Header
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
        />

        <main>
          <Outlet />
        </main>
      </div>
    </div>
  ); 
}