import { useState } from "react";
import { Outlet } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Bell, CheckSquare, FileText } from "lucide-react";
import { Sidebar } from "./Sidebar";
import { MobileNav } from "./MobileNav";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-dvh overflow-hidden bg-ct-bg">
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex w-64 flex-shrink-0">
        <div className="w-full">
          <Sidebar />
        </div>
      </div>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
            />
            <motion.div
              className="fixed left-0 top-0 bottom-0 z-50 w-72 lg:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
            >
              <Sidebar onClose={() => setSidebarOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex-shrink-0 flex items-center gap-3 px-4 sm:px-6 h-16 border-b border-ct-border bg-ct-surface/80 backdrop-blur-xl">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg text-ct-text-muted hover:text-ct-text hover:bg-ct-elevated transition-colors"
          >
            <Menu size={20} />
          </button>

          {/* Logo mobile */}
          <div className="lg:hidden flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-gold-gradient flex items-center justify-center">
              <span className="font-display font-800 text-ct-bg text-xs">CT</span>
            </div>
            <span className="font-display font-700 text-sm text-ct-text">CRM</span>
          </div>

          <div className="flex-1" />

          {/* Quick actions */}
          <div className="flex items-center gap-1">
            <NavLink
              to="/tasks"
              className={({ isActive }) =>
                cn("p-2 rounded-lg text-ct-text-muted hover:text-ct-text hover:bg-ct-elevated transition-colors",
                  isActive && "text-ct-gold")}
            >
              <CheckSquare size={18} />
            </NavLink>
            <NavLink
              to="/documents"
              className={({ isActive }) =>
                cn("p-2 rounded-lg text-ct-text-muted hover:text-ct-text hover:bg-ct-elevated transition-colors",
                  isActive && "text-ct-gold")}
            >
              <FileText size={18} />
            </NavLink>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto pb-20 lg:pb-0">
          <Outlet />
        </main>

        {/* Mobile nav */}
        <div className="lg:hidden">
          <MobileNav />
        </div>
      </div>
    </div>
  );
}
