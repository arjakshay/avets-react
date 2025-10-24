import Sidebar from "../components/Sidebar";
import { Outlet } from "react-router-dom";
import { useState, useEffect } from "react";

export default function DashboardLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      
      // Auto-close sidebar when switching from mobile to desktop
      if (!mobile && mobileSidebarOpen) {
        setMobileSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [mobileSidebarOpen]);

  // Function to handle sidebar collapse from the Sidebar component
  const handleSidebarCollapse = (isCollapsed) => {
    setSidebarCollapsed(isCollapsed);
  };

  // Function to handle mobile sidebar state
  const handleMobileSidebarToggle = (isOpen) => {
    setMobileSidebarOpen(isOpen);
  };

  // Calculate the main content area margin based on sidebar state
  const getMainContentMargin = () => {
    if (isMobile) {
      return "ml-0";
    }
    return sidebarCollapsed ? "ml-16" : "ml-64";
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar 
        onCollapseChange={handleSidebarCollapse}
        onMobileToggle={handleMobileSidebarToggle}
        isMobile={isMobile}
        mobileOpen={mobileSidebarOpen}
      />
      
      {/* Overlay for mobile when sidebar is open */}
      {isMobile && mobileSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        ></div>
      )}
      
      {/* Main content area - full width with proper margin */}
      <div className={`flex-1 transition-all duration-300 ${getMainContentMargin()} w-full overflow-auto`}>
        <main className="w-full h-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}