import React, { useState, useEffect } from 'react';
import { 
  FaChartLine, 
  FaChartBar, 
  FaChartPie, 
  FaFileExport, 
  FaFilter, 
  FaDownload,
  FaClock,
  FaArrowRight,
  FaSearch,
  FaCalendarAlt,
  FaTimes
} from "react-icons/fa";

// Helper function to get icon component by name
const getIconComponent = (iconName, size = 20) => {
  switch(iconName) {
    case 'FaChartLine': return <FaChartLine size={size} />;
    case 'FaChartBar': return <FaChartBar size={size} />;
    case 'FaChartPie': return <FaChartPie size={size} />;
    default: return <FaChartLine size={size} />;
  }
};

const ReportsDashboard = () => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [recentReports, setRecentReports] = useState([]);

  // Sample report data structure - now storing icon names instead of JSX elements
  const reportCategories = [
    {
      id: 'sales',
      title: 'Sales Reports',
      iconName: 'FaChartLine',
      color: 'from-blue-500 to-blue-700',
      reports: [
        { 
          id: 'sales-lead-time', 
          name: 'Sales Lead Time', 
          description: 'Measure time from order to delivery', 
          filters: ['customer', 'dateRange', 'period'],
          component: 'SalesLeadReport'
        },
        { 
          id: 'sales-performance', 
          name: 'Sales Performance', 
          description: 'Track sales team effectiveness', 
          filters: ['dateRange', 'region', 'product'],
        },
        { 
          id: 'sales-by-product', 
          name: 'Sales by Product', 
          description: 'Revenue analysis by product category', 
          filters: ['dateRange', 'category'],
        },
        { 
          id: 'sales-by-region', 
          name: 'Sales by Region', 
          description: 'Geographical sales distribution', 
          filters: ['dateRange', 'region'],
        },
      ]
    },
    {
      id: 'purchase',
      title: 'Purchase Reports',
      iconName: 'FaChartBar',
      color: 'from-green-500 to-green-700',
      reports: [
        { 
          id: 'purchase-lead-time', 
          name: 'Purchase Lead Time', 
          description: 'Vendor delivery performance metrics', 
          filters: ['supplier', 'dateRange', 'period'],
        },
        { 
          id: 'vendor-performance', 
          name: 'Vendor Performance', 
          description: 'Supplier quality and delivery analysis', 
          filters: ['dateRange', 'supplier'],
        },
        { 
          id: 'purchase-spend', 
          name: 'Purchase Spend Analysis', 
          description: 'Procurement cost tracking', 
          filters: ['dateRange', 'category', 'supplier'],
        },
      ]
    },
    {
      id: 'finance',
      title: 'Finance Reports',
      iconName: 'FaChartPie',
      color: 'from-purple-500 to-purple-700',
      reports: [
        { 
          id: 'profit-loss', 
          name: 'Profit & Loss', 
          description: 'Income statement and financial performance', 
          filters: ['dateRange', 'department'],
        },
        { 
          id: 'cash-flow', 
          name: 'Cash Flow', 
          description: 'Cash inflow and outflow analysis', 
          filters: ['dateRange'],
        },
        { 
          id: 'balance-sheet', 
          name: 'Balance Sheet', 
          description: 'Assets, liabilities and equity statement', 
          filters: ['dateRange'],
        },
      ]
    }
  ];

  // Load recent reports from localStorage on component mount
  useEffect(() => {
    const savedRecentReports = localStorage.getItem('recentReports');
    if (savedRecentReports) {
      try {
        const parsedReports = JSON.parse(savedRecentReports);
        setRecentReports(parsedReports);
      } catch (e) {
        console.error('Failed to parse recent reports from localStorage', e);
        localStorage.removeItem('recentReports');
      }
    }
  }, []);

  // Save recent reports to localStorage whenever they change
  useEffect(() => {
    if (recentReports.length > 0) {
      localStorage.setItem('recentReports', JSON.stringify(recentReports));
    }
  }, [recentReports]);

  // Filter reports based on active category and search term
  const filteredReports = reportCategories
    .filter(category => activeCategory === 'all' || category.id === activeCategory)
    .flatMap(category => 
      category.reports
        .filter(report => 
          report.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          report.description.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .map(report => ({ 
          ...report, 
          category: category.title, 
          color: category.color, 
          iconName: category.iconName 
        }))
    );

  // Open report in new tab
  const openReportInNewTab = (report, event) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    // Generate a unique URL for the report
    const reportUrl = `/app/reports/${report.id}`;
    
    // Use a timeout to ensure the UI doesn't block
    setTimeout(() => {
      // Create a temporary link and trigger click
      const link = document.createElement('a');
      link.href = reportUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }, 100);
    
    // Add to recently viewed (avoid duplicates)
    setRecentReports(prev => {
      const filtered = prev.filter(r => r.id !== report.id);
      const updated = [{
        ...report, 
        viewedAt: new Date().toISOString()
      }, ...filtered];
      return updated.slice(0, 4); // Keep only 4 most recent
    });
  };

  // Clear recent reports
  const clearRecentReports = () => {
    setRecentReports([]);
    localStorage.removeItem('recentReports');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Business Intelligence Reports</h1>
          <p className="text-gray-600 mt-2">Access all your company reports and analytics in one place</p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FaSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveCategory('all')}
                className={`px-4 py-2 rounded-lg text-sm font-medium ${activeCategory === 'all' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                All Reports
              </button>
              {reportCategories.map(category => (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${activeCategory === category.id ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                >
                  {getIconComponent(category.iconName, 16)}
                  {category.title}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Recently Viewed Section */}
        {recentReports.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                <FaClock className="text-blue-500" /> Recently Viewed
              </h2>
              <button 
                onClick={clearRecentReports}
                className="text-sm text-gray-500 hover:text-gray-700 flex items-center"
              >
                Clear all
                <FaTimes className="ml-1" size={12} />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {recentReports.map(report => (
                <ReportCard 
                  key={report.id} 
                  report={report} 
                  onOpen={openReportInNewTab} 
                  isRecent={true}
                />
              ))}
            </div>
          </div>
        )}

        {/* Reports Grid */}
        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            {activeCategory === 'all' ? 'All Reports' : reportCategories.find(c => c.id === activeCategory)?.title}
          </h2>
          
          {filteredReports.length === 0 ? (
            <div className="bg-white rounded-xl shadow-sm p-8 text-center">
              <div className="mx-auto w-16 h-16 flex items-center justify-center bg-gray-100 rounded-full mb-4">
                <FaSearch className="text-gray-400 text-xl" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-1">No reports found</h3>
              <p className="text-gray-500">Try adjusting your search or filter criteria</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredReports.map(report => (
                <ReportCard 
                  key={report.id} 
                  report={report} 
                  onOpen={openReportInNewTab} 
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Individual Report Card Component
const ReportCard = ({ report, onOpen, isRecent }) => {
  const [isHovered, setIsHovered] = useState(false);

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onOpen(report, e);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onOpen(report, e);
    }
  };

  return (
    <div 
      className={`bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-all duration-200 ${isHovered ? 'shadow-md transform -translate-y-1' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className={`h-2 bg-gradient-to-r ${report.color}`}></div>
      
      <div 
        className="p-5 cursor-pointer"
        onClick={handleClick}
        onKeyPress={handleKeyPress}
        tabIndex={0}
        role="button"
        aria-label={`Open ${report.name} report`}
      >
        <div className="flex items-start justify-between mb-4">
          <div className={`p-3 rounded-lg bg-gradient-to-r ${report.color} text-white`}>
            {getIconComponent(report.iconName)}
          </div>
          
          {isRecent && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              Recent
            </span>
          )}
        </div>
        
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{report.name}</h3>
        <p className="text-gray-600 text-sm mb-4">{report.description}</p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center text-sm text-gray-500">
            <FaFilter size={12} className="mr-1" />
            <span>{report.filters.length} filters</span>
          </div>
          
          <div className="flex items-center text-blue-600 font-medium text-sm">
            Open report
            <FaArrowRight className="ml-1" size={14} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsDashboard;