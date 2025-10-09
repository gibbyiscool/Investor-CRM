// src/app.jsx
import React from "react";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router-dom";
import Sidebar, {
  IconBoard,
  IconDirectory,
  IconInvestors,
  IconSequences,
  IconTasks,
  IconSettings,
  IconPipeline
} from "./components/Sidebar.jsx";

import { useAuth } from "./auth/AuthContext.jsx";
import RequireAuth from "./auth/RequireAuth.jsx";

// Pages
import Dashboard from "./pages/Dashboard.jsx";
import Pipeline from "./pages/Pipeline.jsx";
import Directory from "./pages/Directory.jsx";
import Sequences from "./pages/Sequences.jsx";
import Tasks from "./pages/Tasks.jsx";
import Login from "./pages/Login.jsx";
import Settings from "./pages/Settings.jsx";

const navItems = [
  { to: "/", label: "Dashboard", icon: <IconBoard /> },
  { to: "/pipeline", label: "Pipeline", icon: <IconPipeline /> },
  { to: "/directory", label: "Directory", icon: <IconDirectory /> },
  { to: "/sequences", label: "Sequences", icon: <IconSequences /> },
  { to: "/tasks", label: "Tasks", icon: <IconTasks /> },
  { to: "/settings", label: "Settings", icon: <IconSettings /> }
];

function AppLayout() {
  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex">
      <Sidebar items={navItems} initialCollapsed={false} />
      <main className="flex-1 p-6 max-w-[1600px] mx-auto">
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  const { isAuthed } = useAuth();

  return (
    <BrowserRouter>
      <Routes>
        {/* Public: login (no sidebar) */}
        <Route path="/login" element={<Login />} />

        {/* Protected app */}
        <Route
          path="/"
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          {/* Home */}
          <Route index element={<Dashboard />} />
          {/* New Pipeline route */}
          <Route path="pipeline" element={<Pipeline />} />
          <Route path="directory" element={<Directory />} />
          <Route path="sequences" element={<Sequences />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Fallback: choose based on auth */}
        <Route path="*" element={<Navigate to={isAuthed ? "/" : "/login"} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
