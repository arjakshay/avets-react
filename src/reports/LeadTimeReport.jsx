import React, { useState, useEffect } from "react";

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem
} from "../components/ui/Select";
import ExcelJS from 'exceljs';
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { getPurchaseLeadTime, getSalesLeadTime } from "../api/reportApi";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  Cell
} from "recharts";
import { Skeleton } from "../components/ui/Skeleton";
import { CalendarIcon, DownloadIcon, RefreshCwIcon } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "../components/ui/Card";
import { format } from "date-fns";
import { Calendar } from "../components/ui/Calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../components/ui/Popover";
import { Button } from "../components/ui/Button";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

export default function LeadTimeReport({ type }) {
  const [filterType, setFilterType] = useState("FY");
  const [fy, setFy] = useState(new Date().getFullYear().toString());
  const [month, setMonth] = useState("");
  const [quarter, setQuarter] = useState("");
  const [dateRange, setDateRange] = useState({
    from: new Date(new Date().setMonth(new Date().getMonth() - 1)),
    to: new Date()
  });
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const financialYears = [
    new Date().getFullYear() - 1,
    new Date().getFullYear(),
    new Date().getFullYear() + 1
  ].map(String);

  const months = Array.from({ length: 12 }, (_, i) => ({
    value: (i + 1).toString(),
    label: new Date(0, i).toLocaleString("default", { month: "long" })
  }));

  const quarters = [
    { value: "1", label: "Q1 (Apr-Jun)" },
    { value: "2", label: "Q2 (Jul-Sep)" },
    { value: "3", label: "Q3 (Oct-Dec)" },
    { value: "4", label: "Q4 (Jan-Mar)" }
  ];

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { filterType };

      if (filterType === "FY" && fy) params.year = fy;
      if (filterType === "MONTH" && month) {
        params.year = fy;
        params.month = month;
      }
      if (filterType === "QUARTER" && quarter) {
        params.year = fy;
        params.quarter = quarter;
      }
      if (filterType === "RANGE" && dateRange.from && dateRange.to) {
        params.startDate = format(dateRange.from, 'yyyy-MM-dd');
        params.endDate = format(dateRange.to, 'yyyy-MM-dd');
      }

      let res;
      if (type.toLowerCase() === "purchase") {
        res = await getPurchaseLeadTime(params);
      } else if (type.toLowerCase() === "sales") {
        res = await getSalesLeadTime(params);
      }

      if (res?.data?.length === 0) {
        setError("No data available for the selected filters");
      }
      setData(res?.data || []);
    } catch (err) {
      console.error(`Error fetching ${type} lead time report:`, err);
      setError("Failed to load data. Please try again.");
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [type, filterType, fy, month, quarter, dateRange]);

  const exportExcel = async () => {
    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet("LeadTime");
      
      // Add headers
      worksheet.columns = [
        { header: "Product", key: "productName", width: 30 },
        { header: "Average Lead Time (Days)", key: "averageLeadTimeDays", width: 25 },
        { header: "Minimum Lead Time", key: "minLeadTimeDays", width: 20 },
        { header: "Maximum Lead Time", key: "maxLeadTimeDays", width: 20 }
      ];

      // Style headers
      worksheet.getRow(1).font = { bold: true };
      worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' }
      };

      // Add data
      data.forEach(item => {
        worksheet.addRow({
          productName: item.productName,
          averageLeadTimeDays: item.averageLeadTimeDays,
          minLeadTimeDays: item.minLeadTimeDays || '-',
          maxLeadTimeDays: item.maxLeadTimeDays || '-'
        });
      });

      // Auto-fit columns
      worksheet.columns.forEach(column => {
        column.width = column.header.length + 5;
      });

      // Generate buffer
      const buffer = await workbook.xlsx.writeBuffer();
      
      // Create blob and download
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${type}_LeadTime_Report_${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting Excel:', error);
      alert('Failed to export Excel file. Please try again.');
    }
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text(`${type} Lead Time Report - ${getFilterTitle()}`, 14, 20);
    autoTable(doc, {
      startY: 30,
      head: [["Product", "Avg Days", "Min Days", "Max Days"]],
      body: data.map(d => [
        d.productName,
        d.averageLeadTimeDays,
        d.minLeadTimeDays || '-',
        d.maxLeadTimeDays || '-'
      ])
    });
    doc.save(`${type}_LeadTime_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  const getFilterTitle = () => {
    switch (filterType) {
      case "FY": return `FY ${fy}`;
      case "MONTH": return `${months.find(m => m.value === month)?.label} ${fy}`;
      case "QUARTER": return `${quarters.find(q => q.value === quarter)?.label} ${fy}`;
      case "RANGE":
        return `${format(dateRange.from, 'MMM dd, yyyy')} - ${format(dateRange.to, 'MMM dd, yyyy')}`;
      default: return "";
    }
  };

  const handleDateRangeSelect = (range) => {
    if (range?.from && range?.to) {
      setDateRange(range);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-10 w-1/3" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
        <Skeleton className="h-80 w-full" />
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <main className="p-6 w-full h-full space-y-6">
      {/* Header + Export Buttons */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">{type} Lead Time Report</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchData} disabled={loading}>
            <RefreshCwIcon className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={exportExcel}>
            <DownloadIcon className="mr-2 h-4 w-4" />
            Excel
          </Button>
          <Button variant="secondary" onClick={exportPDF}>
            <DownloadIcon className="mr-2 h-4 w-4" />
            PDF
          </Button>
        </div>
      </div>

      {/* Filters Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Filter Type */}
            <div className="space-y-2">
              <label className="block text-sm font-medium">Time Period</label>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FY">Financial Year</SelectItem>
                  <SelectItem value="MONTH">Month</SelectItem>
                  <SelectItem value="QUARTER">Quarter</SelectItem>
                  <SelectItem value="RANGE">Custom Date Range</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* FY */}
            {(filterType === "FY" || filterType === "MONTH" || filterType === "QUARTER") && (
              <div className="space-y-2">
                <label className="block text-sm font-medium">Financial Year</label>
                <Select value={fy} onValueChange={setFy}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select year" />
                  </SelectTrigger>
                  <SelectContent>
                    {financialYears.map(year => (
                      <SelectItem key={year} value={year}>{year}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Month */}
            {filterType === "MONTH" && (
              <div className="space-y-2">
                <label className="block text-sm font-medium">Month</label>
                <Select value={month} onValueChange={setMonth}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select month" />
                  </SelectTrigger>
                  <SelectContent>
                    {months.map(m => (
                      <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Quarter */}
            {filterType === "QUARTER" && (
              <div className="space-y-2">
                <label className="block text-sm font-medium">Quarter</label>
                <Select value={quarter} onValueChange={setQuarter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select quarter" />
                  </SelectTrigger>
                  <SelectContent>
                    {quarters.map(q => (
                      <SelectItem key={q.value} value={q.value}>{q.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Date Range */}
            {filterType === "RANGE" && (
              <div className="space-y-2 md:col-span-2">
                <label className="block text-sm font-medium">Date Range</label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateRange.from ? (
                        dateRange.to ? (
                          <>
                            {format(dateRange.from, "MMM dd, yyyy")} -{" "}
                            {format(dateRange.to, "MMM dd, yyyy")}
                          </>
                        ) : (
                          format(dateRange.from, "MMM dd, yyyy")
                        )
                      ) : (
                        <span>Pick a date range</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      initialFocus
                      mode="range"
                      defaultMonth={dateRange.from}
                      selected={dateRange}
                      onSelect={handleDateRangeSelect}
                      numberOfMonths={2}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Status */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-600">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      {data.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Average Lead Time</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {`${Math.round(
                  data.reduce((sum, item) => sum + item.averageLeadTimeDays, 0) / data.length
                )} days`}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Fastest Product</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {data.reduce((min, item) =>
                  item.averageLeadTimeDays < min.averageLeadTimeDays ? item : min,
                  data[0]
                ).productName} ({Math.min(...data.map(d => d.averageLeadTimeDays))} days)
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Slowest Product</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {data.reduce((max, item) =>
                  item.averageLeadTimeDays > max.averageLeadTimeDays ? item : max,
                  data[0]
                ).productName} ({Math.max(...data.map(d => d.averageLeadTimeDays))} days)
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Chart */}
      {data.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Lead Time by Product</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data}
                  margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                  layout="vertical"
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" label={{ value: 'Days', position: 'insideBottomRight', offset: -10 }} />
                  <YAxis
                    dataKey="productName"
                    type="category"
                    width={120}
                    tick={{ fontSize: 12 }}
                  />
                  <Tooltip
                    formatter={(value) => [`${value} days`, 'Lead Time']}
                    labelFormatter={(label) => `Product: ${label}`}
                  />
                  <Legend />
                  <Bar
                    dataKey="averageLeadTimeDays"
                    name="Average Lead Time"
                    fill="#4F46E5"
                    radius={[0, 4, 4, 0]}
                  >
                    {data.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      ) : !error && (
        <Card>
          <CardContent className="p-8 text-center text-gray-500">
            No data available for the selected filters
          </CardContent>
        </Card>
      )}

      {/* Data Table */}
      {data.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Detailed Data</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Product
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Avg Days
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Min Days
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Max Days
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {data.map((item, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {item.productName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.averageLeadTimeDays}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.minLeadTimeDays || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.maxLeadTimeDays || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <div className="text-sm text-gray-500">
              Showing {data.length} products
            </div>
            <div className="space-x-2">
              <Button variant="outline" size="sm" onClick={exportExcel}>
                Export Excel
              </Button>
              <Button variant="outline" size="sm" onClick={exportPDF}>
                Export PDF
              </Button>
            </div>
          </CardFooter>
        </Card>
      )}
    </main>
  );
}