import React, { useState, useEffect } from 'react';
import { 
  FaFileExport, 
  FaFilter, 
  FaChartBar, 
  FaChartLine, 
  FaChartPie, 
  FaDownload,
  FaCalendarAlt,
  FaChevronDown,
  FaChevronRight
} from "react-icons/fa";
import { getSalesLeadTime, getPurchaseLeadTime } from '../api/reportApi';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";

const ReportsSection = () => {
  const [activeReport, setActiveReport] = useState('sales');
  const [activeSubReport, setActiveSubReport] = useState('lead-time');
  const [filters, setFilters] = useState({
    customerId: '',
    supplierId: '',
    filterType: '',
    month: '',
    quarter: '',
    year: new Date().getFullYear(),
    startDate: null,
    endDate: null
  });
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expandedFilters, setExpandedFilters] = useState(false);

  // Report structure
  const reportCategories = {
    sales: {
      title: 'Sales Reports',
      icon: <FaChartLine className="mr-2" />,
      reports: [
        { id: 'lead-time', name: 'Sales Lead Time', api: getSalesLeadTime },
        { id: 'performance', name: 'Sales Performance' },
        { id: 'by-product', name: 'Sales by Product' },
        { id: 'by-region', name: 'Sales by Region' }
      ]
    },
    purchase: {
      title: 'Purchase Reports',
      icon: <FaChartBar className="mr-2" />,
      reports: [
        { id: 'lead-time', name: 'Purchase Lead Time', api: getPurchaseLeadTime },
        { id: 'vendor', name: 'Vendor Performance' },
        { id: 'spend', name: 'Purchase Spend Analysis' }
      ]
    },
    finance: {
      title: 'Finance Reports',
      icon: <FaChartPie className="mr-2" />,
      reports: [
        { id: 'profit-loss', name: 'Profit & Loss' },
        { id: 'cash-flow', name: 'Cash Flow' },
        { id: 'balance-sheet', name: 'Balance Sheet' }
      ]
    }
  };

  useEffect(() => {
    if (activeReport && activeSubReport) {
      const category = reportCategories[activeReport];
      const report = category.reports.find(r => r.id === activeSubReport);
      
      if (report && report.api) {
        fetchReportData(report.api);
      }
    }
  }, [activeReport, activeSubReport, filters]);

  const fetchReportData = async (apiFunction) => {
    setLoading(true);
    setError(null);
    
    try {
      // Prepare params - remove empty values
      const params = Object.fromEntries(
        Object.entries(filters).filter(([_, v]) => v !== '' && v !== null)
      );
      
      const response = await apiFunction(params);
      setReportData(response.data);
    } catch (err) {
      setError('Failed to fetch report data. Please try again.');
      console.error('Report fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleApplyFilters = () => {
    const category = reportCategories[activeReport];
    const report = category.reports.find(r => r.id === activeSubReport);
    
    if (report && report.api) {
      fetchReportData(report.api);
    }
  };

  const handleResetFilters = () => {
    setFilters({
      customerId: '',
      supplierId: '',
      filterType: '',
      month: '',
      quarter: '',
      year: new Date().getFullYear(),
      startDate: null,
      endDate: null
    });
  };

  const exportReport = (format) => {
    // In a real implementation, this would generate a downloadable file
    console.log(`Exporting report to ${format}`);
    // Actual implementation would use a library like jsPDF for PDF or exceljs for Excel
  };

  const renderFilters = () => {
    const isSalesReport = activeReport === 'sales';
    const isPurchaseReport = activeReport === 'purchase';
    
    return (
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center">
            <FaFilter className="mr-2" /> Filters
          </h3>
          <button 
            onClick={() => setExpandedFilters(!expandedFilters)}
            className="text-blue-600 text-sm flex items-center"
          >
            {expandedFilters ? 'Collapse' : 'Expand'} 
            {expandedFilters ? <FaChevronDown className="ml-1" /> : <FaChevronRight className="ml-1" />}
          </button>
        </div>
        
        {expandedFilters && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {(isSalesReport || isPurchaseReport) && (
              <>
                {isSalesReport && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
                    <input
                      type="text"
                      placeholder="Customer ID"
                      value={filters.customerId}
                      onChange={(e) => handleFilterChange('customerId', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                )}
                
                {isPurchaseReport && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                    <input
                      type="text"
                      placeholder="Supplier ID"
                      value={filters.supplierId}
                      onChange={(e) => handleFilterChange('supplierId', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Filter Type</label>
                  <select
                    value={filters.filterType}
                    onChange={(e) => handleFilterChange('filterType', e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select Type</option>
                    <option value="MONTH">Month</option>
                    <option value="QUARTER">Quarter</option>
                    <option value="FY">Fiscal Year</option>
                    <option value="RANGE">Date Range</option>
                  </select>
                </div>
                
                {filters.filterType === 'MONTH' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
                    <select
                      value={filters.month}
                      onChange={(e) => handleFilterChange('month', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Month</option>
                      {[...Array(12)].map((_, i) => (
                        <option key={i+1} value={i+1}>
                          {new Date(0, i).toLocaleString('default', { month: 'long' })}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                
                {filters.filterType === 'QUARTER' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Quarter</label>
                    <select
                      value={filters.quarter}
                      onChange={(e) => handleFilterChange('quarter', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Quarter</option>
                      <option value="1">Q1</option>
                      <option value="2">Q2</option>
                      <option value="3">Q3</option>
                      <option value="4">Q4</option>
                    </select>
                  </div>
                )}
                
                {(filters.filterType === 'MONTH' || filters.filterType === 'QUARTER' || filters.filterType === 'FY') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                    <input
                      type="number"
                      placeholder="Year"
                      value={filters.year}
                      onChange={(e) => handleFilterChange('year', e.target.value)}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                )}
                
                {filters.filterType === 'RANGE' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                      <DatePicker
                        selected={filters.startDate}
                        onChange={(date) => handleFilterChange('startDate', date)}
                        selectsStart
                        startDate={filters.startDate}
                        endDate={filters.endDate}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        placeholderText="Select start date"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                      <DatePicker
                        selected={filters.endDate}
                        onChange={(date) => handleFilterChange('endDate', date)}
                        selectsEnd
                        startDate={filters.startDate}
                        endDate={filters.endDate}
                        minDate={filters.startDate}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        placeholderText="Select end date"
                      />
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        )}
        
        <div className="flex justify-end space-x-3">
          <button
            onClick={handleResetFilters}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            Reset
          </button>
          <button
            onClick={handleApplyFilters}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Apply Filters
          </button>
        </div>
      </div>
    );
  };

  const renderReportData = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="bg-red-50 p-4 rounded-md mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">{error}</h3>
            </div>
          </div>
        </div>
      );
    }

    if (reportData.length === 0) {
      return (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No report data</h3>
          <p className="mt-1 text-sm text-gray-500">Apply filters to generate a report.</p>
        </div>
      );
    }

    // Render different data based on report type
    const currentReport = reportCategories[activeReport].reports.find(r => r.id === activeSubReport);
    
    if (currentReport.id === 'lead-time') {
      return (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {activeReport === 'sales' ? 'Customer' : 'Supplier'}
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Order Date
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Delivery Date
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Lead Time (Days)
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {reportData.map((item, index) => (
                  <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {item.customerName || item.supplierName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(item.orderDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(item.deliveryDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {item.leadTimeDays}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    // Default table view for other reports
    return (
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {Object.keys(reportData[0]).map((key) => (
                  <th key={key} scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {reportData.map((item, index) => (
                <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                  {Object.values(item).map((value, i) => (
                    <td key={i} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {typeof value === 'object' ? JSON.stringify(value) : value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-gray-100">
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-64 bg-white border-r border-gray-200 overflow-y-auto">
          <div className="p-4">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Reports</h2>
            <nav>
              {Object.entries(reportCategories).map(([key, category]) => (
                <div key={key} className="mb-6">
                  <h3 className="text-sm font-medium text-gray-700 flex items-center mb-2">
                    {category.icon} {category.title}
                  </h3>
                  <ul className="space-y-1">
                    {category.reports.map((report) => (
                      <li key={report.id}>
                        <button
                          onClick={() => {
                            setActiveReport(key);
                            setActiveSubReport(report.id);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium ${
                            activeReport === key && activeSubReport === report.id
                              ? 'bg-blue-100 text-blue-700'
                              : 'text-gray-600 hover:bg-gray-100'
                          }`}
                        >
                          {report.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-800">
              {reportCategories[activeReport]?.title} - {reportCategories[activeReport]?.reports.find(r => r.id === activeSubReport)?.name}
            </h1>
            <p className="text-gray-600 mt-1">
              Analyze and export your business data with detailed reports.
            </p>
          </div>

          {renderFilters()}
          
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Report Results</h3>
            <div className="flex space-x-2">
              <button
                onClick={() => exportReport('pdf')}
                className="flex items-center px-3 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 text-sm"
              >
                <FaFileExport className="mr-1" /> Export PDF
              </button>
              <button
                onClick={() => exportReport('excel')}
                className="flex items-center px-3 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 text-sm"
              >
                <FaDownload className="mr-1" /> Export Excel
              </button>
            </div>
          </div>

          {renderReportData()}
        </div>
      </div>
    </div>
  );
};

export default ReportsSection;