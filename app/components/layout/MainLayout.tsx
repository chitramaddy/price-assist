"use client";

import { useState, useEffect, ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface MainLayoutProps {
  children: ReactNode;
  sidebar: ReactNode;
}

export default function MainLayout({ children, sidebar }: MainLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  // Check if mobile on mount and resize
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      // On mobile, default to closed
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Load sidebar state from localStorage
  useEffect(() => {
    if (typeof window !== "undefined" && !isMobile) {
      const saved = localStorage.getItem("sidebarOpen");
      if (saved !== null) {
        setIsSidebarOpen(JSON.parse(saved));
      }
    }
  }, [isMobile]);

  // Save sidebar state to localStorage
  useEffect(() => {
    if (typeof window !== "undefined" && !isMobile) {
      localStorage.setItem("sidebarOpen", JSON.stringify(isSidebarOpen));
    }
  }, [isSidebarOpen, isMobile]);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-white dark:bg-black">
      {/* Main Content Area */}
      <div
        className={cn(
          "flex-1 overflow-auto transition-all duration-300",
          isSidebarOpen && !isMobile && "mr-[400px]"
        )}
      >
        {children}
      </div>

      {/* Sidebar */}
      <div
        className={cn(
          "fixed right-0 top-0 z-50 h-full bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-800 transition-transform duration-300 ease-in-out",
          isSidebarOpen
            ? "translate-x-0"
            : "translate-x-full",
          isMobile ? "w-full" : "w-[400px]"
        )}
      >
        {/* Mobile Overlay */}
        {isMobile && isSidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-40"
            onClick={toggleSidebar}
          />
        )}

        {/* Sidebar Content */}
        <div className="flex flex-col h-full">
          {/* Close Button */}
          <button
            onClick={toggleSidebar}
            className="absolute top-4 right-4 p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors z-10"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
          </button>

          {sidebar}
        </div>
      </div>

      {/* Sidebar Toggle Button (when closed) */}
      {!isSidebarOpen && (
        <button
          onClick={toggleSidebar}
          className="fixed bottom-6 right-6 z-40 p-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg transition-all hover:scale-110"
          aria-label="Open AI Assistant"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
        </button>
      )}
    </div>
  );
}

