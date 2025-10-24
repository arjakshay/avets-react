import { useState, useEffect } from "react";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/Card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/Table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import { getSalesDashboard } from "../api/dashboardApi";
import { FiFilter, FiRefreshCw, FiCalendar, FiChevronDown, FiX } from "react-icons/fi";
import { Button } from "../components/ui/Button";

// Icons
const DownloadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
);

const SpinnerIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
  </svg>
);

const TrendingUpIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
  </svg>
);

const TrendingDownIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
  </svg>
);

export default function Dashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('MONTH');
  const [dashboardData, setDashboardData] = useState({
    totalSales: { amount: '₹0', percentageChange: '0%' },
    totalPurchases: { amount: '₹0', percentageChange: '0%' },
    grossProfit: { amount: '₹0', percentageChange: '0%' },
    profitMargin: { percentage: '0%', percentagePointChange: '0pp' },
    topCustomers: [],
    salesTrend: []
  });

  // New state for enhanced filters
  const [statsFilter, setStatsFilter] = useState("month"); // "month", "quarter", "financialYear"
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedQuarter, setSelectedQuarter] = useState(
    Math.floor(((new Date().getMonth() + 9) % 12) / 3) + 1
  );
  const [selectedFinancialYear, setSelectedFinancialYear] = useState(
    new Date().getMonth() >= 3 ? new Date().getFullYear() : new Date().getFullYear() - 1
  );
  const [showFilters, setShowFilters] = useState(false);

  const getPeriodDisplayText = () => {
    if (statsFilter === "month") {
      return `${new Date(0, selectedMonth - 1).toLocaleString('default', { month: 'short' })}-${new Date().getFullYear().toString().slice(-2)}`;
    } else if (statsFilter === "quarter") {
      return `Q${selectedQuarter}`;
    } else if (statsFilter === "financialYear") {
      return `FY ${selectedFinancialYear}-${(selectedFinancialYear + 1).toString().slice(-2)}`;
    }
    return 'This Month'; // default
  };

  const getPeriodDescription = () => {
    if (statsFilter === "month") {
      const monthName = new Date(0, selectedMonth - 1).toLocaleString('default', { month: 'long' });
      return `${monthName} ${new Date().getFullYear()}`;
    } else if (statsFilter === "quarter") {
      return quarterRanges[selectedQuarter];
    } else if (statsFilter === "financialYear") {
      return `FY ${selectedFinancialYear}-${selectedFinancialYear + 1}`;
    }
    return 'This Month'; // default
  };

  const getChartSubtitle = () => {
    if (statsFilter === "month") {
      return 'Monthly comparison';
    } else if (statsFilter === "quarter") {
      return 'Quarterly comparison';
    } else if (statsFilter === "financialYear") {
      return 'Yearly comparison';
    }
    return 'Monthly comparison'; // default
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // Only pass relevant parameters based on statsFilter
        const params = {
          period: statsFilter
        };

        if (statsFilter === 'month') {
          params.month = selectedMonth;
        }

        if (statsFilter === 'quarter') {
          params.quarter = selectedQuarter;
        }

        if (statsFilter === 'financialYear') {
          params.financialYear = selectedFinancialYear;
        }

        const response = await getSalesDashboard(filter, params);

        // Transform salesTrend data for Recharts
        const transformedSalesTrend = response.data.salesTrend?.months?.map((month, index) => ({
          name: month,
          sales: response.data.salesTrend?.sales?.[index] || 0,
          purchases: response.data.salesTrend?.purchases?.[index] || 0
        })) || [];

        setDashboardData({
          ...response.data,
          salesTrend: transformedSalesTrend,
          topCustomers: Array.isArray(response.data.topCustomers) ?
            response.data.topCustomers : []
        });
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
        setDashboardData(prev => ({
          ...prev,
          salesTrend: [],
          topCustomers: []
        }));
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [filter, statsFilter, selectedMonth, selectedQuarter, selectedFinancialYear]);

  // Function to check if a date falls within the selected filter period
  const isDateInPeriod = (dateString, period, value, year) => {
    if (!dateString) return false;

    const date = new Date(dateString);
    const dateMonth = date.getMonth() + 1; // 1-12
    const dateYear = date.getFullYear();

    if (period === "month") {
      return dateMonth === value && dateYear === year;
    } else if (period === "quarter") {
      // For financial year quarters (April-March)
      // Q1: Apr-Jun (months 4-6) of the selected year
      // Q2: Jul-Sep (months 7-9) of the selected year
      // Q3: Oct-Dec (months 10-12) of the selected year
      // Q4: Jan-Mar (months 1-3) of the next year

      if (value === 1) return dateMonth >= 4 && dateMonth <= 6 && dateYear === year;
      if (value === 2) return dateMonth >= 7 && dateMonth <= 9 && dateYear === year;
      if (value === 3) return dateMonth >= 10 && dateMonth <= 12 && dateYear === year;
      if (value === 4) return dateMonth >= 1 && dateMonth <= 3 && dateYear === year + 1;
    } else if (period === "financialYear") {
      // Financial year: April (month 4) to March (month 3) of next year
      if (dateMonth >= 4) {
        return dateYear === year; // Apr-Dec of selected year
      } else {
        return dateYear === year + 1; // Jan-Mar of next year
      }
    }

    return true; // "all" period
  };

  // Get financial year options for the next 10 years
  const getFinancialYearOptions = () => {
    const currentYear = new Date().getFullYear();
    const years = [];

    // Start from 2 years before current year to 8 years after (total 11 years)
    for (let i = currentYear - 2; i <= currentYear + 8; i++) {
      years.push(i);
    }
    return years;
  };

  // Get quarter ranges for display
  const getQuarterRanges = () => {
    return {
      1: "Q1 (Apr - Jun)",
      2: "Q2 (Jul - Sep)",
      3: "Q3 (Oct - Dec)",
      4: "Q4 (Jan - Mar)"
    };
  };

  const quarterRanges = getQuarterRanges();

  const handleStatsFilterChange = (filterType) => {
    setStatsFilter(filterType);
  };

  const clearFilters = () => {
    setStatsFilter("month");
    setSelectedMonth(new Date().getMonth() + 1);
    setSelectedQuarter(Math.floor(((new Date().getMonth() + 9) % 12) / 3) + 1);
    setSelectedFinancialYear(new Date().getMonth() >= 3 ? new Date().getFullYear() : new Date().getFullYear() - 1);
  };

  // Since amounts are already formatted from API, we'll just display them directly
  const displayAmount = (amount) => amount || '₹0';

  const exportToExcel = async () => {
    if (!dashboardData || !dashboardData.topCustomers || !dashboardData.salesTrend) return;

    try {
      // Import exceljs dynamically to avoid SSR issues
      const ExcelJS = (await import('exceljs')).default;
      const workbook = new ExcelJS.Workbook();

      // Add Worksheets
      const customerSheet = workbook.addWorksheet('Top Customers');
      const trendSheet = workbook.addWorksheet('Sales Trend');

      // Add data to Top Customers sheet
      customerSheet.columns = [
        { header: 'Rank', key: 'rank', width: 10 },
        { header: 'Customer Name', key: 'customerName', width: 30 },
        { header: 'Sales Amount', key: 'salesAmount', width: 15 }
      ];

      dashboardData.topCustomers.forEach(customer => {
        customerSheet.addRow({
          rank: customer.rank,
          customerName: customer.customerName,
          salesAmount: customer.salesAmount
        });
      });

      // Add styling to customer sheet header
      customerSheet.getRow(1).font = { bold: true };
      customerSheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' }
      };

      // Add data to Sales Trend sheet
      trendSheet.columns = [
        { header: 'Period', key: 'period', width: 15 },
        { header: 'Sales', key: 'sales', width: 15 },
        { header: 'Purchases', key: 'purchases', width: 15 }
      ];

      dashboardData.salesTrend.forEach(item => {
        trendSheet.addRow({
          period: item.name,
          sales: item.sales,
          purchases: item.purchases
        });
      });

      // Add styling to trend sheet header
      trendSheet.getRow(1).font = { bold: true };
      trendSheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' }
      };

      // Write to buffer and create download
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });

      saveAs(blob, "Dashboard_Report.xlsx");
    } catch (error) {
      console.error("Error exporting to Excel:", error);
      // Fallback: Show error message to user
      alert("Failed to export Excel file. Please try again.");
    }
  };

  const exportToPDF = () => {
    if (!dashboardData || !dashboardData.topCustomers) return;

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Dashboard Summary Report', 14, 20);
    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 28);

    autoTable(doc, {
      head: [['Rank', 'Customer Name', 'Sales (INR)']],
      body: dashboardData.topCustomers.map((cust) => [
        cust.rank,
        cust.customerName,
        cust.salesAmount.replace('₹', '')
      ]),
      startY: 40,
      theme: 'grid',
    });

    doc.save('Dashboard_Report.pdf');
  };

  const getTrendIcon = (percentageChange) => {
    if (!percentageChange) return null;
    const isPositive = !percentageChange.startsWith('-');
    return isPositive ? <TrendingUpIcon /> : <TrendingDownIcon />;
  };

  if (isLoading && !dashboardData) {
    return (
      <div className="flex justify-center items-center h-screen">
        <SpinnerIcon />
      </div>
    );
  }

  return (
    <main className="flex flex-col gap-6 p-6 w-full h-full bg-gray-50 text-gray-800">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Sales Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">Overview of your sales performance and key metrics</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="flex gap-2">
            {/* <Button
              variant="outline"
              onClick={exportToExcel}
              className="flex items-center gap-2 border-red-200 bg-blue-50 text-blue-700 hover:bg-red-100 hover:text-blue-800 hover:border-blue-300 transition-all duration-200 shadow-sm"
              disabled={!dashboardData?.topCustomers?.length}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Excel
            </Button>

            <Button
              variant="outline"
              onClick={exportToPDF}
              className="flex items-center gap-2 border-red-200 bg-blue-50 text-blue-700 hover:bg-red-100 hover:text-blue-800 hover:border-blue-300 transition-all duration-200 shadow-sm"
              disabled={!dashboardData?.topCustomers?.length}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
              </svg>
              PDF
            </Button> */}

            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 border-red-200 bg-blue-50 text-blue-700 hover:bg-red-100 hover:text-blue-800 hover:border-blue-300 transition-all duration-200 shadow-sm"
            >
              {showFilters ? (
                <>
                  <FiX className="h-4 w-4" />
                  Hide Filters
                </>
              ) : (
                <>
                  <FiFilter className="h-4 w-4" />
                  Show Filters
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm transition-all duration-300">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Filter Data</h3>
            <button
              onClick={clearFilters}
              className="text-sm text-blue-600 hover:text-blue-800 flex items-center"
            >
              <FiRefreshCw className="mr-1" size={14} />
              Reset Filters
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
            {/* <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Time Range</label>
              <Select value={filter} onValueChange={setFilter}>
                <SelectTrigger className="w-full bg-white border-gray-300 focus:ring-blue-500 focus:border-blue-500">
                  <SelectValue placeholder="Select time range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MONTH">Monthly</SelectItem>
                  <SelectItem value="QUARTER">Quarterly</SelectItem>
                  <SelectItem value="FY">Financial Year</SelectItem>
                </SelectContent>
              </Select>
            </div> */}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">View Period</label>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => handleStatsFilterChange("month")}
                  className={`px-3 py-2 text-sm rounded-lg transition-colors ${statsFilter === "month"
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                    }`}
                >
                  Month
                </button>
                <button
                  onClick={() => handleStatsFilterChange("quarter")}
                  className={`px-3 py-2 text-sm rounded-lg transition-colors ${statsFilter === "quarter"
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                    }`}
                >
                  Quarter
                </button>
                <button
                  onClick={() => handleStatsFilterChange("financialYear")}
                  className={`px-3 py-2 text-sm rounded-lg transition-colors ${statsFilter === "financialYear"
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                    }`}
                >
                  Financial Year
                </button>
              </div>
            </div>

            {/* Month Selector */}
            {statsFilter === "month" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select Month</label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value={1}>January</option>
                  <option value={2}>February</option>
                  <option value={3}>March</option>
                  <option value={4}>April</option>
                  <option value={5}>May</option>
                  <option value={6}>June</option>
                  <option value={7}>July</option>
                  <option value={8}>August</option>
                  <option value={9}>September</option>
                  <option value={10}>October</option>
                  <option value={11}>November</option>
                  <option value={12}>December</option>
                </select>
              </div>
            )}

            {/* Quarter Selector */}
            {statsFilter === "quarter" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select Quarter</label>
                <select
                  value={selectedQuarter}
                  onChange={(e) => setSelectedQuarter(parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value={1}>{quarterRanges[1]}</option>
                  <option value={2}>{quarterRanges[2]}</option>
                  <option value={3}>{quarterRanges[3]}</option>
                  <option value={4}>{quarterRanges[4]}</option>
                </select>
              </div>
            )}

            {/* Financial Year Selector */}
            {statsFilter === "financialYear" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select Financial Year</label>
                <select
                  value={selectedFinancialYear}
                  onChange={(e) => setSelectedFinancialYear(parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  {getFinancialYearOptions().map(year => (
                    <option key={year} value={year}>
                      FY {year}-{year + 1}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Active Filter Info */}
          {statsFilter !== "all" && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
              <div className="flex items-center">
                <FiCalendar className="text-blue-600 mr-2" />
                <span className="text-sm text-blue-800">
                  Showing data for:{" "}
                  {statsFilter === "month" &&
                    `${new Date(0, selectedMonth - 1).toLocaleString('default', { month: 'long' })} ${new Date().getFullYear()}`
                  }
                  {statsFilter === "quarter" &&
                    `${quarterRanges[selectedQuarter]} ${new Date().getFullYear()}`
                  }
                  {statsFilter === "financialYear" &&
                    `Financial Year: ${selectedFinancialYear}-${selectedFinancialYear + 1}`
                  }
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Summary Cards Row */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-lg transition-all duration-300 border-0 bg-gradient-to-br from-blue-50 to-indigo-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center">
              Total Sales
              {getTrendIcon(dashboardData.totalSales?.percentageChange)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-800">
              {displayAmount(dashboardData.totalSales?.amount)}
            </div>
            <p className={`text-xs mt-1 flex items-center ${dashboardData.totalSales?.percentageChange?.startsWith('-') ? 'text-red-600' : 'text-green-600'}`}>
              {dashboardData.totalSales?.percentageChange || '0%'} from last period
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-300 border-0 bg-gradient-to-br from-green-50 to-emerald-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center">
              Total Purchases
              {getTrendIcon(dashboardData.totalPurchases?.percentageChange)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-800">
              {displayAmount(dashboardData.totalPurchases?.amount)}
            </div>
            <p className={`text-xs mt-1 flex items-center ${dashboardData.totalPurchases?.percentageChange?.startsWith('-') ? 'text-red-600' : 'text-green-600'}`}>
              {dashboardData.totalPurchases?.percentageChange || '0%'} from last period
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-300 border-0 bg-gradient-to-br from-purple-50 to-violet-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center">
              Gross Profit
              {getTrendIcon(dashboardData.grossProfit?.percentageChange)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-800">
              {displayAmount(dashboardData.grossProfit?.amount)}
            </div>
            <p className={`text-xs mt-1 flex items-center ${dashboardData.grossProfit?.percentageChange?.startsWith('-') ? 'text-red-600' : 'text-green-600'}`}>
              {dashboardData.grossProfit?.percentageChange || '0%'} from last period
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-all duration-300 border-0 bg-gradient-to-br from-amber-50 to-orange-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center">
              Profit Margin
              {getTrendIcon(dashboardData.profitMargin?.percentagePointChange)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-800">
              {dashboardData.profitMargin?.percentage || '0%'}
            </div>
            <p className={`text-xs mt-1 flex items-center ${dashboardData.profitMargin?.percentagePointChange?.startsWith('-') ? 'text-red-600' : 'text-green-600'}`}>
              {dashboardData.profitMargin?.percentagePointChange || '0pp'} from last period
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 grid-cols-1 lg:grid-cols-2">
        {/* Top Customers */}
        <Card className="hover:shadow-lg transition-all duration-300 border-0">
          <CardHeader className="bg-gray-50 py-3 border-b">
            <CardTitle className="flex justify-between items-center text-base font-semibold">
              <span className="text-gray-800">Top Customers by Sales</span>
              <span className="text-sm font-normal text-gray-500 bg-gray-100 px-2 py-1 rounded-md">
                {getPeriodDescription()}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex justify-center items-center h-40">
                <SpinnerIcon />
              </div>
            ) : dashboardData.topCustomers?.length ? (
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    <TableHead className="w-[50px] text-xs text-gray-500 font-medium py-3">#</TableHead>
                    <TableHead className="text-xs text-gray-500 font-medium py-3">Customer</TableHead>
                    <TableHead className="text-right text-xs text-gray-500 font-medium py-3">Sales</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dashboardData.topCustomers.map((customer, index) => (
                    <TableRow
                      key={`${customer.rank}-${customer.customerName}`}
                      className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                    >
                      <TableCell className="py-3 font-medium text-gray-900">{customer.rank}</TableCell>
                      <TableCell className="py-3 font-medium text-gray-900">{customer.customerName}</TableCell>
                      <TableCell className="text-right py-3 font-semibold text-gray-900">
                        {customer.salesAmount}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="flex justify-center items-center h-40 text-gray-500">
                No customer data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sales vs Purchase Chart */}
        <Card className="hover:shadow-lg transition-all duration-300 border-0">
          <CardHeader className="bg-gray-50 py-3 border-b">
            <CardTitle className="text-base font-semibold text-gray-800">Sales vs Purchase Trend</CardTitle>
            <CardDescription className="text-sm text-gray-500">
              {getChartSubtitle()} comparison
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[350px] p-4">
            {isLoading ? (
              <div className="flex justify-center items-center h-full">
                <SpinnerIcon />
              </div>
            ) : dashboardData.salesTrend?.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dashboardData.salesTrend}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.1} />
                    </linearGradient>
                    <linearGradient id="colorPurchases" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#6b7280', fontSize: 12 }}
                    axisLine={{ stroke: '#e5e7eb' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#6b7280', fontSize: 12 }}
                    axisLine={{ stroke: '#e5e7eb' }}
                    tickLine={false}
                    tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'INR']}
                    labelFormatter={(label) => `Period: ${label}`}
                    contentStyle={{
                      background: '#ffffff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.375rem',
                      boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
                    }}
                  />
                  <Legend
                    verticalAlign="top"
                    height={36}
                    iconType="circle"
                    iconSize={10}
                  />
                  <Area
                    type="monotone"
                    dataKey="sales"
                    stroke="#6366f1"
                    fillOpacity={1}
                    fill="url(#colorSales)"
                    name="Sales"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="purchases"
                    stroke="#10b981"
                    fillOpacity={1}
                    fill="url(#colorPurchases)"
                    name="Purchase"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex justify-center items-center h-full text-gray-500">
                No chart data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}