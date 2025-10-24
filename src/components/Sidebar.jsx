import {
  FaThLarge,
  FaUserFriends,
  FaBoxOpen,
  FaBell,
  FaShoppingCart,
  FaChartLine,
  FaAdjust,
  FaUser,
  FaEnvelope,
  FaSignOutAlt,
  FaPhone,
  FaFileAlt,
  FaChevronDown,
  FaChevronRight,
  FaTimes,
  FaBars,
  FaSearch,
  FaFilter,
  FaUndo,
  FaCog,
  FaTasks,
  FaQuestionCircle,
  FaMoon,
  FaSun,
  FaUsers,
  FaMoneyBill,
  FaUniversity,
  FaMoneyCheckAlt,
  FaExchangeAlt,
  FaQuestion, // Added for Enquiry icon
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { NavLink, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";

export default function Sidebar({ onCollapseChange, onMobileToggle, isMobile, mobileOpen, setMobileOpen }) {
  const { user, userMenu, logout } = useAuth(); // Added userMenu from context
  const navigate = useNavigate();
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const sidebarRef = useRef(null);

  useEffect(() => {
    // Check for saved dark mode preference
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    setDarkMode(savedDarkMode);
    if (savedDarkMode) {
      document.documentElement.classList.add('dark');
    }
    
    // Notify parent component about collapse state changes
    if (onCollapseChange) {
      onCollapseChange(isCollapsed);
    }
  }, [isCollapsed, onCollapseChange]);

  // Auto-close sidebar when clicking outside on mobile
  useEffect(() => {
    function handleClickOutside(event) {
      if (isMobile && mobileOpen && sidebarRef.current && !sidebarRef.current.contains(event.target)) {
        closeMobileSidebar();
      }
    }
    
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMobile, mobileOpen]);

  // Auto-open dropdown if current path matches a submenu item
  useEffect(() => {
    if (navItems) {
      navItems.forEach(item => {
        if (item.submenu) {
          const isActive = item.submenu.some(subItem => 
            location.pathname.startsWith(subItem.path)
          );
          if (isActive) {
            setActiveDropdown(item.label);
          }
        }
      });
    }
  }, [location.pathname, userMenu]); // Added userMenu dependency

  const handleLogout = () => {
    logout();
    //navigate("/login");
  };

  const toggleDropdown = (label) => {
    if (activeDropdown === label) {
      setActiveDropdown(null);
    } else {
      setActiveDropdown(label);
    }
  };

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', newDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  // Helper function to convert icon string to component
  const getIconComponent = (iconName) => {
    const iconMap = {
      FaThLarge: <FaThLarge />,
      FaUserFriends: <FaUserFriends />,
      FaBoxOpen: <FaBoxOpen />,
      FaBell: <FaBell />,
      FaPhone: <FaPhone />,
      FaUsers: <FaUsers />,
      FaTasks: <FaTasks />,
      FaShoppingCart: <FaShoppingCart />,
      FaChartLine: <FaChartLine />,
      FaAdjust: <FaAdjust />,
      FaUniversity: <FaUniversity />,
      FaMoneyCheckAlt: <FaMoneyCheckAlt />,
      FaExchangeAlt: <FaExchangeAlt />,
      FaFileAlt: <FaFileAlt />,
      FaQuestionCircle: <FaQuestionCircle />,
      FaQuestion: <FaQuestion />, // Added for Enquiry
      // Add other icon mappings as needed
    };
    return iconMap[iconName] || <FaQuestionCircle />;
  };

  // Convert backend menu structure to frontend navItems format
  const buildNavItemsFromSections = (sections) => {
    if (!sections) return [];
    
    const navItems = [];
    
    sections.forEach(section => {
      // Add section title if it exists
      if (section.title) {
        navItems.push({ section: section.title });
      } else if (section.title === null) {
        navItems.push({ section: null }); // Divider
      }
      
      // Add menu items
      section.items.forEach(item => {
        if (item.submenu && item.submenu.length > 0) {
          // This is a submenu item
          navItems.push({
            label: item.label,
            icon: getIconComponent(item.icon),
            submenu: item.submenu.map(subItem => ({
              label: subItem.label,
              path: subItem.path
            }))
          });
        } else {
          // This is a regular menu item
          navItems.push({
            label: item.label,
            icon: getIconComponent(item.icon),
            path: item.path
          });
        }
      });
    });
    
    return navItems;
  };

  // If userMenu is not available, use default menu structure
  const getDefaultNavItems = () => {
    return [
      { section: "Main" },
      {
        label: "Dashboard",
        icon: <FaThLarge />,
        path: "/app/dashboard"
      },
      
      { section: "Management" },
      {
        label: "Customers",
        icon: <FaUserFriends />,
        path: "/app/customers"
      },
      {
        label: "Suppliers",
        icon: <FaUniversity />,
        path: "/app/suppliers"
      },
      {
        label: "Products",
        icon: <FaBoxOpen />,
        path: "/app/products"
      },
      {
        label: "Employees",
        icon: <FaUsers />,
        path: "/app/employees"
      },
      
      { section: "Operations" },
      {
        label: "Enquiries", // Added Enquiries menu
        icon: <FaQuestion />,
        path: "/app/enquiries"
      },
      {
        label: "Purchases",
        icon: <FaShoppingCart />,
        submenu: [
          { label: "Purchase Orders", path: "/app/purchase-orders" },
          { label: "Purchase Receipts", path: "/app/purchase-receipt" },
          { label: "Purchase Returns", path: "/app/purchase-returns" }
        ]
      },
      {
        label: "Sales",
        icon: <FaMoneyBill />,
        submenu: [
          { label: "Sales Orders", path: "/app/sales-orders" },
          { label: "Dispatches", path: "/app/dispatches" },
          { label: "Invoices", path: "/app/invoices" },
          { label: "Sales Returns", path: "/app/sales-returns" }
        ]
      },
      
      { section: "Finance" },
      {
        label: "Banking",
        icon: <FaMoneyCheckAlt />,
        submenu: [
          { label: "Banks", path: "/app/finance/banks" },
          { label: "Transactions", path: "/app/finance/bank-transactions" }
        ]
      },
      
      { section: "Tools" },
      {
        label: "Tasks",
        icon: <FaTasks />,
        path: "/app/tasks"
      },
      {
        label: "Reports",
        icon: <FaChartLine />,
        submenu: [
          { label: "Dashboard", path: "/app/reports" },
          { label: "Sales Lead Time", path: "/app/reports/sales-lead-time" },
          { label: "Purchase Lead Time", path: "/app/reports/purchase-lead-time" }
        ]
      }
    ];
  };

  // Get navItems from backend data or use default as fallback
  const navItems = userMenu ? buildNavItemsFromSections(userMenu.sections) : getDefaultNavItems();

  // Filter menu items based on search query
  const filteredNavItems = navItems.filter(item => {
    if (item.section !== undefined) return true;
    
    if (searchQuery.trim() === "") return true;
    
    const labelMatch = item.label.toLowerCase().includes(searchQuery.toLowerCase());
    
    let submenuMatch = false;
    if (item.submenu) {
      submenuMatch = item.submenu.some(subItem => 
        subItem.label.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    return labelMatch || submenuMatch;
  });

  const toggleSidebar = () => {
    if (isMobile) {
      const newState = !mobileOpen;
      setMobileOpen(newState);
      if (onMobileToggle) {
        onMobileToggle(newState);
      }
    } else {
      setIsCollapsed(!isCollapsed);
    }
  };

  const closeMobileSidebar = () => {
    if (isMobile && mobileOpen) {
      setMobileOpen(false);
      if (onMobileToggle) {
        onMobileToggle(false);
      }
    }
  };

  // Tooltip component for collapsed menu items
  const Tooltip = ({ children, label }) => (
    <div className="relative group">
      {children}
      {isCollapsed && (
        <div className="absolute left-14 top-1/2 -translate-y-1/2 z-50 
                      bg-gray-900 text-white text-xs px-2 py-1 rounded-md 
                      opacity-0 group-hover:opacity-100 transition-opacity duration-300
                      pointer-events-none whitespace-nowrap shadow-lg">
          {label}
        </div>
      )}
    </div>
  );

  const sidebarContent = (
    <>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-700">
        <div className={`text-[#3B82F6] font-extrabold transition-all duration-300 ${isCollapsed ? 'text-xl' : 'text-2xl'} dark:text-blue-400`}>
          {isCollapsed ? 'A' : 'AVETS'}
        </div>
        <button 
          onClick={toggleSidebar}
          className="p-1.5 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white"
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isMobile ? <FaTimes size={18} /> : isCollapsed ? <FaBars size={16} /> : <FaChevronRight size={16} />}
        </button>
      </div>
      
      {/* Search Bar */}
      <div className={`px-3 py-4 transition-all duration-300 ${isCollapsed ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        <div className={`relative flex items-center rounded-lg transition-all duration-300 ${searchFocused ? 'ring-2 ring-blue-500 bg-white dark:bg-gray-700' : 'bg-gray-100 dark:bg-gray-700'}`}>
          <FaSearch className="absolute left-3 text-gray-400" size={14} />
          <input
            type="text"
            placeholder="Search menu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className="w-full pl-9 pr-4 py-2.5 bg-transparent text-sm border-none focus:outline-none placeholder-gray-500 dark:placeholder-gray-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-2 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-full"
            >
              <FaTimes size={12} />
            </button>
          )}
        </div>
      </div>
      
      {/* Navigation Items */}
      <ul className="space-y-1 px-2 flex-1 mt-1 overflow-y-auto py-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent dark:scrollbar-thumb-gray-600">
        {filteredNavItems.length > 0 ? (
          filteredNavItems.map((item, idx) => {
            if (item.section !== undefined) {
              return item.section ? (
                !isCollapsed && (
                  <li key={idx} className="text-xs font-semibold text-gray-500 mt-4 mb-1 px-3 uppercase tracking-wider dark:text-gray-400">
                    {item.section}
                  </li>
                )
              ) : (
                !isCollapsed && <div className="my-3 border-t border-gray-200 dark:border-gray-700" key={idx}></div>
              );
            }

            if (item.submenu) {
              const isActive = item.submenu.some(subItem => 
                location.pathname.startsWith(subItem.path)
              );
              
              return (
                <li key={idx}>
                  <Tooltip label={item.label}>
                    <button
                      onClick={() => toggleDropdown(item.label)}
                      onMouseEnter={() => setHoveredItem(item.label)}
                      onMouseLeave={() => setHoveredItem(null)}
                      className={`flex items-center justify-between w-full px-3 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                        isActive 
                          ? "bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 shadow-sm" 
                          : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-base transition-transform duration-200 group-hover:scale-110">{item.icon}</span>
                        {!isCollapsed && <span>{item.label}</span>}
                      </div>
                      {!isCollapsed && (
                        <span className={`text-xs transition-transform duration-200 ${activeDropdown === item.label ? 'rotate-0' : '-rotate-90'}`}>
                          <FaChevronDown />
                        </span>
                      )}
                    </button>
                  </Tooltip>
                  
                  {/* Expanded submenu (when sidebar is not collapsed) */}
                  {!isCollapsed && activeDropdown === item.label && (
                    <ul className="ml-4 mt-1 space-y-1 pl-5 border-l border-gray-200 dark:border-gray-700 animate-fadeIn">
                      {item.submenu.map((subItem, subIdx) => (
                        <li key={subIdx}>
                          <NavLink
                            to={subItem.path}
                            onClick={closeMobileSidebar}
                            className={({ isActive }) =>
                              `flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                                isActive 
                                  ? "text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400 shadow-sm" 
                                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-700"
                              }`
                            }
                          >
                            <span className="text-xs w-3 flex justify-center transition-transform duration-200 hover:scale-125">•</span>
                            <span>{subItem.label}</span>
                          </NavLink>
                        </li>
                      ))}
                    </ul>
                  )}
                  
                  {/* Floating submenu (when sidebar is collapsed) */}
                  {isCollapsed && hoveredItem === item.label && (
                    <div className="absolute left-16 top-0 z-50 bg-white dark:bg-gray-800 shadow-lg rounded-lg py-2 min-w-48 border border-gray-200 dark:border-gray-700 animate-fadeIn">
                      <div className="text-xs font-semibold text-gray-500 dark:text-gray-400 px-4 py-2 uppercase tracking-wider border-b border-gray-100 dark:border-gray-700">
                        {item.label}
                      </div>
                      <ul className="py-1">
                        {item.submenu.map((subItem, subIdx) => (
                          <li key={subIdx}>
                            <NavLink
                              to={subItem.path}
                              onClick={closeMobileSidebar}
                              className={({ isActive }) =>
                                `flex items-center gap-2 px-4 py-2.5 text-sm transition-colors duration-150 ${
                                  isActive 
                                    ? "text-blue-600 bg-blue-50 dark:bg-blue-900/20 dark:text-blue-400" 
                                    : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                                }`
                              }
                            >
                              <span>{subItem.label}</span>
                            </NavLink>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              );
            }

            return (
              <li key={idx}>
                <Tooltip label={item.label}>
                  <NavLink
                    to={item.path}
                    onClick={closeMobileSidebar}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-all duration-200 group ${
                        isActive 
                          ? "bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 shadow-sm" 
                          : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
                      }`
                    }
                  >
                    <span className="text-base transition-transform duration-200 group-hover:scale-110">{item.icon}</span>
                    {!isCollapsed && <span>{item.label}</span>}
                  </NavLink>
                </Tooltip>
              </li>
            );
          })
        ) : (
          // Loading or empty state
          <li className="px-3 py-4 text-center text-gray-500 dark:text-gray-400 text-sm">
            {userMenu === null ? "Loading menu..." : "No menu items available"}
          </li>
        )}
        
        {searchQuery && filteredNavItems.filter(item => item.section === undefined).length === 0 && (
          <li className="px-3 py-4 text-center text-gray-500 dark:text-gray-400 text-sm animate-pulse">
            No results found for "{searchQuery}"
          </li>
        )}
      </ul>

      {/* Footer Section */}
      <div className="p-3 border-t border-gray-100 dark:border-gray-700">
        <div className="flex items-center justify-between mb-2 px-1">
          <button 
            onClick={toggleDarkMode}
            className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200 group"
            title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
          >
            <span className="transition-transform duration-300 group-hover:rotate-12">
              {darkMode ? <FaSun size={14} /> : <FaMoon size={14} />}
            </span>
            {!isCollapsed && <span>{darkMode ? "Light Mode" : "Dark Mode"}</span>}
          </button>
          
          {!isCollapsed && (
            <div className="flex gap-1">
              <button 
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                title="Settings"
              >
                <FaCog size={14} />
              </button>
              <button 
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                title="Help & Support"
              >
                <FaQuestionCircle size={14} />
              </button>
            </div>
          )}
        </div>
        
        <div className={`p-2 rounded-lg bg-gray-50 dark:bg-gray-700 text-sm text-gray-600 dark:text-gray-300 flex items-center transition-all duration-300 ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
          <div className="bg-gradient-to-br from-blue-400 to-blue-600 w-9 h-9 rounded-full flex items-center justify-center font-bold text-white flex-shrink-0 shadow-md">
            {user?.userId?.charAt(0)?.toUpperCase() || "U"}
          </div>
          {!isCollapsed && (
            <div className="flex flex-col overflow-hidden flex-1 min-w-0">
              <p className="font-semibold text-gray-800 dark:text-white truncate">
                {user?.userId}
              </p>
              <p className="text-gray-500 dark:text-gray-400 text-xs truncate">
                {user?.emailId}
              </p>
            </div>
          )}
          {!isCollapsed && (
            <button
              onClick={handleLogout}
              className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors duration-200 p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-600"
              title="Logout"
            >
              <FaSignOutAlt size={14} />
            </button>
          )}
        </div>
      </div>
    </>
  );

  if (isMobile) {
    return (
      <>
        <button 
          onClick={toggleSidebar}
          className="fixed top-4 left-4 z-30 p-2.5 rounded-md bg-white shadow-md text-gray-700 dark:bg-gray-800 dark:text-gray-300 md:hidden transition-colors hover:bg-gray-100 dark:hover:bg-gray-700 backdrop-blur-sm bg-opacity-90"
          aria-label="Open menu"
        >
          <FaBars size={18} />
        </button>
        
        {/* Backdrop for mobile */}
        {mobileOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden backdrop-blur-sm transition-opacity duration-300"
            onClick={closeMobileSidebar}
          />
        )}
        
        <div 
          ref={sidebarRef}
          className={`fixed h-screen bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col justify-between z-50 transition-transform duration-300 ease-in-out ${mobileOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full'} md:translate-x-0 md:relative md:z-auto w-64`}
        >
          {sidebarContent}
        </div>
      </>
    );
  }

  return (
    <div 
      ref={sidebarRef}
      className={`fixed h-screen bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col justify-between transition-all duration-300 ease-in-out ${isCollapsed ? 'w-16' : 'w-64'} overflow-y-auto z-30`}
    >
      {sidebarContent}
    </div>
  );
}