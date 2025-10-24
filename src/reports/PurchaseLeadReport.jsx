import React, { useState, useEffect } from 'react';
import { 
  FaFilter, 
  FaFileExport, 
  FaDownload, 
  FaCalendarAlt,
  FaChartLine,
  FaChartBar,
  FaChartPie,
  FaTable,
  FaChevronDown,
  FaTimes,
  FaSync,
  FaEye,
  FaRegClock
} from "react-icons/fa";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Bar, Pie, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { getPurchaseLeadTime } from '../api/reportApi';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import ExcelJS from 'exceljs';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const PurchaseLeadReport = () => {
  const [filters, setFilters] = useState({
    filterType: 'MONTH',
    month: new Date().getMonth() + 1,
    quarter: Math.floor((new Date().getMonth() + 3) / 3),
    year: new Date().getFullYear(),
    startDate: null,
    endDate: null
  });
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedFilters, setExpandedFilters] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [viewMode, setViewMode] = useState('table'); // 'table', 'bar', 'pie', 'line'

  // Fetch data when component mounts or filters change
  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Prepare params - remove empty values
      const params = Object.fromEntries(
        Object.entries(filters).filter(([_, v]) => v !== '' && v !== null)
      );
      
      // Convert dates to ISO string if they exist
      if (params.startDate) {
        params.startDate = params.startDate.toISOString().split('T')[0];
      }
      if (params.endDate) {
        params.endDate = params.endDate.toISOString().split('T')[0];
      }
      
      const response = await getPurchaseLeadTime(params);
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
    fetchReportData();
  };

  const handleResetFilters = () => {
    setFilters({
      filterType: 'MONTH',
      month: new Date().getMonth() + 1,
      quarter: Math.floor((new Date().getMonth() + 3) / 3),
      year: new Date().getFullYear(),
      startDate: null,
      endDate: null
    });
  };

  const exportReport = async (format) => {
    setExporting(true);
    try {
      // Create filename with timestamp
      const timestamp = new Date().toISOString().split('T')[0];
      
      // Prepare filter text for the report
      let filterText = `Period: ${filters.filterType}`;
      
      if (filters.filterType === 'MONTH') {
        const monthName = new Date(0, filters.month - 1).toLocaleString('default', { month: 'long' });
        filterText += ` - ${monthName} ${filters.year}`;
      } else if (filters.filterType === 'QUARTER') {
        filterText += ` - Q${filters.quarter} ${filters.year}`;
      } else if (filters.filterType === 'FY') {
        filterText += ` - FY ${filters.year}`;
      } else if (filters.filterType === 'RANGE' && filters.startDate && filters.endDate) {
        filterText += ` - ${filters.startDate.toLocaleDateString()} to ${filters.endDate.toLocaleDateString()}`;
      }
      
      if (format === 'pdf') {
        // Create PDF document
        const doc = new jsPDF();
        
        // Add title
        doc.setFontSize(18);
        doc.text('Purchase Lead Time Report', 14, 22);
        
        // Add filters information
        doc.setFontSize(12);
        doc.text(filterText, 14, 30);
        doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 38);
        
        // Add summary section
        doc.setFontSize(14);
        doc.text('Summary', 14, 50);
        
        doc.setFontSize(10);
        doc.text(`Total Products: ${metrics.totalProducts}`, 14, 58);
        doc.text(`Average Lead Time: ${metrics.avgLeadTime.toFixed(1)} days`, 14, 66);
        doc.text(`Critical Items (>7 days): ${metrics.critical}`, 14, 74);
        doc.text(`Good Performance (≤3 days): ${metrics.good}`, 14, 82);
        
        // Add table with report data
        doc.setFontSize(14);
        doc.text('Product Lead Time Details', 14, 94);
        
        // Prepare table data
        const tableData = sortedData.map(item => [
          item.productId,
          item.productName,
          item.averageLeadTimeDays.toFixed(1),
          item.minLeadTimeDays,
          item.maxLeadTimeDays,
          item.averageLeadTimeDays === 0 ? 'No Data' :
          item.averageLeadTimeDays > 7 ? 'Critical' :
          item.averageLeadTimeDays > 3 ? 'Moderate' : 'Good'
        ]);
        
        // Generate table
        doc.autoTable({
          startY: 100,
          head: [['Product ID', 'Product Name', 'Avg Days', 'Min Days', 'Max Days', 'Status']],
          body: tableData,
          theme: 'grid',
          headStyles: {
            fillColor: [41, 128, 185],
            textColor: 255,
            fontStyle: 'bold'
          },
          alternateRowStyles: {
            fillColor: [240, 240, 240]
          },
          styles: {
            fontSize: 9,
            cellPadding: 3
          }
        });
        
        // Save the PDF
        doc.save(`purchase-lead-time-report-${timestamp}.pdf`);
        
      } else if (format === 'excel') {
        // Create a new workbook
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Lead Time Report');
        
        // Add title and metadata
        worksheet.mergeCells('A1:F1');
        worksheet.getCell('A1').value = 'Purchase Lead Time Report';
        worksheet.getCell('A1').font = { bold: true, size: 16 };
        worksheet.getCell('A1').alignment = { horizontal: 'center' };
        
        worksheet.getCell('A3').value = 'Period';
        worksheet.getCell('B3').value = filterText;
        
        worksheet.getCell('A4').value = 'Generated on';
        worksheet.getCell('B4').value = new Date().toLocaleDateString();
        
        // Add summary section
        worksheet.getCell('A6').value = 'Summary';
        worksheet.getCell('A6').font = { bold: true, size: 14 };
        
        worksheet.getCell('A7').value = 'Total Products';
        worksheet.getCell('B7').value = metrics.totalProducts;
        
        worksheet.getCell('A8').value = 'Average Lead Time';
        worksheet.getCell('B8').value = `${metrics.avgLeadTime.toFixed(1)} days`;
        
        worksheet.getCell('A9').value = 'Critical Items (>7 days)';
        worksheet.getCell('B9').value = metrics.critical;
        
        worksheet.getCell('A10').value = 'Good Performance (≤3 days)';
        worksheet.getCell('B10').value = metrics.good;
        
        // Add empty row
        worksheet.getCell('A11').value = '';
        
        // Add table header
        worksheet.getCell('A12').value = 'Product Lead Time Details';
        worksheet.getCell('A12').font = { bold: true, size: 14 };
        worksheet.mergeCells('A12:F12');
        
        // Add column headers
        const headers = ['Product ID', 'Product Name', 'Avg Days', 'Min Days', 'Max Days', 'Status'];
        headers.forEach((header, index) => {
          const cell = worksheet.getCell(13, index + 1);
          cell.value = header;
          cell.font = { bold: true };
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: '297FB8' } // Blue background
          };
          cell.font = { bold: true, color: { argb: 'FFFFFF' } }; // White text
          cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
          };
        });
        
        // Add data rows
        sortedData.forEach((item, rowIndex) => {
          const row = rowIndex + 14;
          
          worksheet.getCell(`A${row}`).value = item.productId;
          worksheet.getCell(`B${row}`).value = item.productName;
          worksheet.getCell(`C${row}`).value = item.averageLeadTimeDays;
          worksheet.getCell(`D${row}`).value = item.minLeadTimeDays;
          worksheet.getCell(`E${row}`).value = item.maxLeadTimeDays;
          worksheet.getCell(`F${row}`).value = item.averageLeadTimeDays === 0 ? 'No Data' :
            item.averageLeadTimeDays > 7 ? 'Critical' :
            item.averageLeadTimeDays > 3 ? 'Moderate' : 'Good';
          
          // Add borders to all cells
          for (let col = 1; col <= 6; col++) {
            worksheet.getCell(row, col).border = {
              top: { style: 'thin' },
              left: { style: 'thin' },
              bottom: { style: 'thin' },
              right: { style: 'thin' }
            };
          }
          
          // Add conditional formatting for status
          if (item.averageLeadTimeDays > 7) {
            worksheet.getCell(`F${row}`).fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFEBEE' } // Light red
            };
            worksheet.getCell(`F${row}`).font = { color: { argb: 'D32F2F' } }; // Dark red text
          } else if (item.averageLeadTimeDays > 3) {
            worksheet.getCell(`F${row}`).fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'FFF8E1' } // Light yellow
            };
            worksheet.getCell(`F${row}`).font = { color: { argb: 'FFA000' } }; // Orange text
          } else if (item.averageLeadTimeDays > 0) {
            worksheet.getCell(`F${row}`).fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'E8F5E9' } // Light green
            };
            worksheet.getCell(`F${row}`).font = { color: { argb: '388E3C' } }; // Dark green text
          } else {
            worksheet.getCell(`F${row}`).fill = {
              type: 'pattern',
              pattern: 'solid',
              fgColor: { argb: 'F5F5F5' } // Light gray
            };
            worksheet.getCell(`F${row}`).font = { color: { argb: '616161' } }; // Gray text
          }
        });
        
        // Set column widths
        worksheet.columns = [
          { width: 15 }, // Product ID
          { width: 30 }, // Product Name
          { width: 12 }, // Avg Days
          { width: 12 }, // Min Days
          { width: 12 }, // Max Days
          { width: 15 }  // Status
        ];
        
        // Format numeric columns
        for (let row = 14; row < sortedData.length + 14; row++) {
          worksheet.getCell(`C${row}`).numFmt = '0.0';
          worksheet.getCell(`D${row}`).numFmt = '0';
          worksheet.getCell(`E${row}`).numFmt = '0';
        }
        
        // Generate Excel file and download
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `purchase-lead-time-report-${timestamp}.xlsx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
      
    } catch (err) {
      console.error('Export error:', err);
      alert('Failed to export report. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  // Calculate overall metrics
  const calculateMetrics = () => {
    if (reportData.length === 0) return {};
    
    const leadTimes = reportData.map(item => item.averageLeadTimeDays);
    const avgLeadTime = leadTimes.reduce((a, b) => a + b, 0) / leadTimes.length;
    const maxLeadTime = Math.max(...leadTimes);
    const minLeadTime = Math.min(...leadTimes);
    
    // Count products with different lead time categories
    const critical = reportData.filter(item => item.averageLeadTimeDays > 7).length;
    const moderate = reportData.filter(item => item.averageLeadTimeDays > 3 && item.averageLeadTimeDays <= 7).length;
    const good = reportData.filter(item => item.averageLeadTimeDays <= 3).length;
    const zero = reportData.filter(item => item.averageLeadTimeDays === 0).length;
    
    return { 
      avgLeadTime, 
      maxLeadTime, 
      minLeadTime, 
      critical, 
      moderate, 
      good, 
      zero,
      totalProducts: reportData.length
    };
  };

  const metrics = calculateMetrics();

  // Prepare data for charts
  const prepareChartData = () => {
    // Sort data by average lead time (descending)
    const sortedData = [...reportData].sort((a, b) => b.averageLeadTimeDays - a.averageLeadTimeDays);
    
    // Bar chart data
    const barData = {
      labels: sortedData.map(item => item.productName),
      datasets: [
        {
          label: 'Average Lead Time (Days)',
          data: sortedData.map(item => item.averageLeadTimeDays),
          backgroundColor: sortedData.map(item => {
            if (item.averageLeadTimeDays === 0) return '#9CA3AF';
            if (item.averageLeadTimeDays > 7) return '#EF4444';
            if (item.averageLeadTimeDays > 3) return '#F59E0B';
            return '#10B981';
          }),
          borderColor: sortedData.map(item => {
            if (item.averageLeadTimeDays === 0) return '#6B7280';
            if (item.averageLeadTimeDays > 7) return '#DC2626';
            if (item.averageLeadTimeDays > 3) return '#D97706';
            return '#059669';
          }),
          borderWidth: 1,
        },
      ],
    };

    // Pie chart data (by lead time category)
    const pieData = {
      labels: ['Critical (>7 days)', 'Moderate (4-7 days)', 'Good (1-3 days)', 'No Data (0 days)'],
      datasets: [
        {
          data: [metrics.critical, metrics.moderate, metrics.good, metrics.zero],
          backgroundColor: ['#EF4444', '#F59E0B', '#10B981', '#9CA3AF'],
          borderColor: ['#DC2626', '#D97706', '#059669', '#6B7280'],
          borderWidth: 1,
        },
      ],
    };

    // Line chart data (top 10 products by lead time)
    const topProducts = sortedData.slice(0, 10);
    const lineData = {
      labels: topProducts.map(item => item.productName),
      datasets: [
        {
          label: 'Average Lead Time',
          data: topProducts.map(item => item.averageLeadTimeDays),
          borderColor: '#3B82F6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.3,
          fill: true,
        },
        {
          label: 'Minimum Lead Time',
          data: topProducts.map(item => item.minLeadTimeDays),
          borderColor: '#10B981',
          backgroundColor: 'transparent',
          borderDash: [5, 5],
          tension: 0.3,
        },
        {
          label: 'Maximum Lead Time',
          data: topProducts.map(item => item.maxLeadTimeDays),
          borderColor: '#EF4444',
          backgroundColor: 'transparent',
          borderDash: [5, 5],
          tension: 0.3,
        },
      ],
    };

    return { barData, pieData, lineData, sortedData };
  };

  const { barData, pieData, lineData, sortedData } = prepareChartData();

  // Chart options
  const barOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Product Lead Time Analysis',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Lead Time (Days)',
        },
      },
      x: {
        ticks: {
          maxRotation: 45,
          minRotation: 45,
        },
      },
    },
  };

  const pieOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Lead Time Distribution by Category',
      },
    },
  };

  const lineOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Top 10 Products - Lead Time Trends',
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Lead Time (Days)',
        },
      },
    },
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center">
              <FaRegClock className="mr-3 text-blue-500" />
              Purchase Lead Time Report
            </h1>
            <p className="text-gray-600 mt-1">
              Analyze product receipt and identify bottlenecks
            </p>
          </div>
          
          <div className="flex space-x-2">
            
            <button
              onClick={() => exportReport('excel')}
              disabled={exporting || reportData.length === 0}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {exporting ? <FaSync className="animate-spin mr-2" /> : <FaDownload className="mr-2" />}
              Export Excel
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        {reportData.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h3 className="text-sm font-medium text-gray-500">Average Lead Time</h3>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {metrics.avgLeadTime.toFixed(1)} days
              </p>
              <p className="text-xs text-gray-500 mt-1">Across all products</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h3 className="text-sm font-medium text-gray-500">Products Analyzed</h3>
              <p className="text-2xl font-bold text-blue-600 mt-1">
                {metrics.totalProducts}
              </p>
              <p className="text-xs text-gray-500 mt-1">In report period</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h3 className="text-sm font-medium text-gray-500">Critical Items</h3>
              <p className="text-2xl font-bold text-red-600 mt-1">
                {metrics.critical}
              </p>
              <p className="text-xs text-gray-500 mt-1">{'>7 days lead time'}</p>
            </div>
            <div className="bg-white rounded-xl shadow-sm p-5">
              <h3 className="text-sm font-medium text-gray-500">On-Time Products</h3>
              <p className="text-2xl font-bold text-green-600 mt-1">
                {metrics.good}
              </p>
              <p className="text-xs text-gray-500 mt-1">{'≤3 days lead time'}</p>
            </div>
          </div>
        )}

        {/* Filters Panel */}
        <div className="bg-white rounded-xl shadow-sm p-5 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center">
              <FaFilter className="mr-2" /> Filters
            </h3>
            <button 
              onClick={() => setExpandedFilters(!expandedFilters)}
              className="text-blue-600 text-sm flex items-center"
            >
              {expandedFilters ? 'Collapse' : 'Expand'} 
              {expandedFilters ? <FaChevronDown className="ml-1" /> : <FaChevronDown className="ml-1 transform rotate-270" />}
            </button>
          </div>
          
          {expandedFilters && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Filter Type</label>
                  <select
                    value={filters.filterType}
                    onChange={(e) => handleFilterChange('filterType', e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  >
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
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={handleResetFilters}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Reset
                </button>
                <button
                  onClick={handleApplyFilters}
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? 'Applying...' : 'Apply Filters'}
                </button>
              </div>
            </>
          )}
        </div>

        {/* View Mode Selector */}
        {reportData.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800">Data Visualization</h3>
              <div className="flex space-x-2">
                <button
                  onClick={() => setViewMode('table')}
                  className={`px-3 py-2 rounded-md text-sm font-medium flex items-center ${viewMode === 'table' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  <FaTable className="mr-2" /> Table
                </button>
                <button
                  onClick={() => setViewMode('bar')}
                  className={`px-3 py-2 rounded-md text-sm font-medium flex items-center ${viewMode === 'bar' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  <FaChartBar className="mr-2" /> Bar Chart
                </button>
                <button
                  onClick={() => setViewMode('pie')}
                  className={`px-3 py-2 rounded-md text-sm font-medium flex items-center ${viewMode === 'pie' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  <FaChartPie className="mr-2" /> Pie Chart
                </button>
                <button
                  onClick={() => setViewMode('line')}
                  className={`px-3 py-2 rounded-md text-sm font-medium flex items-center ${viewMode === 'line' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
                >
                  <FaChartLine className="mr-2" /> Line Chart
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Results Section */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-800">Report Results</h3>
            <span className="text-sm text-gray-500">
              {reportData.length} {reportData.length === 1 ? 'product' : 'products'} analyzed
            </span>
          </div>
          
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : error ? (
            <div className="p-6 text-center">
              <div className="mx-auto w-16 h-16 flex items-center justify-center bg-red-100 rounded-full mb-4">
                <FaTimes className="text-red-500 text-xl" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-1">Error Loading Data</h3>
              <p className="text-gray-500">{error}</p>
              <button
                onClick={fetchReportData}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Try Again
              </button>
            </div>
          ) : reportData.length === 0 ? (
            <div className="p-8 text-center">
              <div className="mx-auto w-16 h-16 flex items-center justify-center bg-gray-100 rounded-full mb-4">
                <FaFilter className="text-gray-400 text-xl" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-1">No data available</h3>
              <p className="text-gray-500">Apply filters to generate a report.</p>
            </div>
          ) : (
            <div className="p-5">
              {viewMode === 'table' && (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Product
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Avg Lead Time
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Min Lead Time
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Max Lead Time
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {sortedData.map((item, index) => (
                        <tr key={index} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            <div>
                              <div>{item.productName}</div>
                              <div className="text-xs text-gray-500">ID: {item.productId}</div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item.averageLeadTimeDays.toFixed(1)} days
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item.minLeadTimeDays} days
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {item.maxLeadTimeDays} days
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              item.averageLeadTimeDays === 0 ? 'bg-gray-100 text-gray-800' :
                              item.averageLeadTimeDays > 7 ? 'bg-red-100 text-red-800' :
                              item.averageLeadTimeDays > 3 ? 'bg-yellow-100 text-yellow-800' :
                              'bg-green-100 text-green-800'
                            }`}>
                              {item.averageLeadTimeDays === 0 ? 'No Data' :
                               item.averageLeadTimeDays > 7 ? 'Critical' :
                               item.averageLeadTimeDays > 3 ? 'Moderate' : 'Good'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {viewMode === 'bar' && (
                <div className="h-96">
                  <Bar data={barData} options={barOptions} />
                </div>
              )}

              {viewMode === 'pie' && (
                <div className="h-96">
                  <Pie data={pieData} options={pieOptions} />
                </div>
              )}

              {viewMode === 'line' && (
                <div className="h-96">
                  <Line data={lineData} options={lineOptions} />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PurchaseLeadReport;