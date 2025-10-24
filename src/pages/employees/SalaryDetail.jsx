import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getSalaryByMonth } from "../../api/employeeApi";
import { FiArrowLeft, FiCalendar, FiDollarSign, FiUser, FiCreditCard, FiFileText, FiDownload, FiPrinter } from "react-icons/fi";

export default function SalaryDetail() {
  const { employeeId, yearMonth } = useParams();
  const navigate = useNavigate();
  const [salary, setSalary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchSalary();
  }, [employeeId, yearMonth]);

  const fetchSalary = async () => {
    try {
      setLoading(true);
      const response = await getSalaryByMonth(employeeId, yearMonth);
      setSalary(response.data);
    } catch (error) {
      console.error("Error fetching salary:", error);
      setError("Failed to load salary details");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Not paid yet";
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      PENDING: "bg-yellow-100 text-yellow-800 border-yellow-200",
      PAID: "bg-green-100 text-green-800 border-green-200",
      PARTIALLY_PAID: "bg-blue-100 text-blue-800 border-blue-200"
    };

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${statusClasses[status] || 'bg-gray-100 text-gray-800 border-gray-200'}`}>
        {status.replace('_', ' ')}
      </span>
    );
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // Implement download functionality
    console.log("Download salary slip");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-3 text-gray-600">Loading salary details...</p>
        </div>
      </div>
    );
  }

  if (error || !salary) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700 text-center">{error || "Salary not found"}</p>
            <button
              onClick={() => navigate(-1)}
              className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition-colors"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gradient-to-br from-gray-50 to-blue-50 min-h-screen print:bg-white">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 print:hidden">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-blue-600 transition-colors bg-white rounded-lg px-4 py-2 shadow-sm border border-gray-200 hover:border-blue-200"
          >
            <FiArrowLeft className="w-5 h-5 mr-2" />
            Back to Salaries
          </button>
          <h2 className="text-3xl font-bold text-gray-800 bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
            Salary Details
          </h2>
          <div className="flex space-x-2">
            <button 
              onClick={handleDownload}
              className="flex items-center text-gray-600 hover:text-blue-600 transition-colors bg-white rounded-lg px-4 py-2 shadow-sm border border-gray-200 hover:border-blue-200"
            >
              <FiDownload className="w-5 h-5 mr-2" />
              Download
            </button>
            <button 
              onClick={handlePrint}
              className="flex items-center text-gray-600 hover:text-blue-600 transition-colors bg-white rounded-lg px-4 py-2 shadow-sm border border-gray-200 hover:border-blue-200"
            >
              <FiPrinter className="w-5 h-5 mr-2" />
              Print
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden transition-all hover:shadow-xl print:shadow-none print:border-none">
          {/* Header Section */}
          <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50 print:bg-white">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-xl font-semibold text-gray-800 flex items-center">
                  <FiCalendar className="w-6 h-6 mr-3 text-blue-600" />
                  {salary.salaryMonth} Salary Statement
                </h3>
                <p className="text-sm text-gray-500 mt-2">
                  For {salary.employee.firstName} {salary.employee.lastName} ({salary.employee.employeeCode})
                </p>
              </div>
              {getStatusBadge(salary.paymentStatus)}
            </div>
          </div>

          <div className="p-8 print:p-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 print:gap-6">
              {/* Earnings Section */}
              <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 print:border print:shadow-sm">
                <h4 className="text-lg font-semibold text-gray-800 mb-5 flex items-center pb-3 border-b border-gray-200">
                  <span className="w-5 h-5 mr-3 text-green-500 text-xl font-semibold">₹</span>
                  {/* <FiDollarSign className="w-5 h-5 mr-3 text-green-500" /> */}
                  Earnings
                </h4>
                <div className="space-y-4">
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Basic Salary</span>
                    <span className="font-medium text-gray-800">{formatCurrency(salary.basicSalary)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">HRA</span>
                    <span className="font-medium text-gray-800">{formatCurrency(salary.hra)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Conveyance Allowance</span>
                    <span className="font-medium text-gray-800">{formatCurrency(salary.conveyanceAllowance)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Medical Allowance</span>
                    <span className="font-medium text-gray-800">{formatCurrency(salary.medicalAllowance)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Special Allowance</span>
                    <span className="font-medium text-gray-800">{formatCurrency(salary.specialAllowance)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Other Allowances</span>
                    <span className="font-medium text-gray-800">{formatCurrency(salary.otherAllowances)}</span>
                  </div>
                  <div className="pt-3 mt-2">
                    <div className="flex justify-between font-semibold text-green-700 bg-green-50 p-3 rounded-lg">
                      <span>Gross Salary</span>
                      <span>{formatCurrency(salary.grossSalary)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Deductions Section */}
              <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 print:border print:shadow-sm">
                <h4 className="text-lg font-semibold text-gray-800 mb-5 flex items-center pb-3 border-b border-gray-200">
                  <FiCreditCard className="w-5 h-5 mr-3 text-red-500" />
                  Deductions
                </h4>
                <div className="space-y-4">
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Professional Tax</span>
                    <span className="font-medium text-red-600">{formatCurrency(salary.professionalTax)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">TDS</span>
                    <span className="font-medium text-red-600">{formatCurrency(salary.tds)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">PF Deduction</span>
                    <span className="font-medium text-red-600">{formatCurrency(salary.pfDeduction)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">ESI Deduction</span>
                    <span className="font-medium text-red-600">{formatCurrency(salary.esiDeduction)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-100">
                    <span className="text-gray-600">Other Deductions</span>
                    <span className="font-medium text-red-600">{formatCurrency(salary.otherDeductions)}</span>
                  </div>
                  <div className="pt-3 mt-2">
                    <div className="flex justify-between font-semibold text-red-700 bg-red-50 p-3 rounded-lg">
                      <span>Total Deductions</span>
                      <span>{formatCurrency(salary.totalDeductions)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Summary Section */}
            <div className="mt-10 pt-8 border-t border-gray-200 print:mt-6">
              <h4 className="text-xl font-semibold text-gray-800 mb-6 flex items-center print:text-lg">
                <FiFileText className="w-6 h-6 mr-3 text-blue-500 print:w-5 print:h-5" />
                Salary Summary
              </h4>
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-100 print:bg-white print:border">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:gap-4">
                  <div className="text-center p-4 bg-white rounded-lg shadow-sm border border-blue-100 print:shadow-none">
                    <p className="text-sm text-gray-600 mb-2">Gross Salary</p>
                    <p className="text-2xl font-bold text-blue-800 print:text-xl">{formatCurrency(salary.grossSalary)}</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg shadow-sm border border-blue-100 print:shadow-none">
                    <p className="text-sm text-gray-600 mb-2">Total Deductions</p>
                    <p className="text-2xl font-bold text-red-800 print:text-xl">{formatCurrency(salary.totalDeductions)}</p>
                  </div>
                  <div className="text-center p-4 bg-white rounded-lg shadow-sm border border-green-100 print:shadow-none">
                    <p className="text-sm text-gray-600 mb-2">Net Salary</p>
                    <p className="text-3xl font-bold text-green-800 print:text-2xl">{formatCurrency(salary.netSalary)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Information */}
            <div className="mt-10 pt-8 border-t border-gray-200 print:mt-6">
              <h4 className="text-xl font-semibold text-gray-800 mb-6 print:text-lg">Payment Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 print:gap-6">
                <div className="bg-gray-50 p-5 rounded-xl border border-gray-100 print:border print:shadow-sm">
                  <div className="flex justify-between mb-4 pb-2 border-b border-gray-200">
                    <span className="text-gray-600">Payment Status</span>
                    {getStatusBadge(salary.paymentStatus)}
                  </div>
                  <div className="flex justify-between mb-3">
                    <span className="text-gray-600">Paid Amount</span>
                    <span className="font-medium text-gray-800">{formatCurrency(salary.paidAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Balance Amount</span>
                    <span className="font-medium text-orange-600">{formatCurrency(salary.balanceAmount)}</span>
                  </div>
                </div>
                <div className="bg-gray-50 p-5 rounded-xl border border-gray-100 print:border print:shadow-sm">
                  <div className="flex justify-between mb-4 pb-2 border-b border-gray-200">
                    <span className="text-gray-600">Payment Date</span>
                    <span className="font-medium text-gray-800">{formatDate(salary.paymentDate)}</span>
                  </div>
                  {salary.bankTransaction && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Bank Transaction</span>
                      <span className="font-medium text-blue-600">#{salary.bankTransaction.id}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Employee Information */}
            <div className="mt-10 pt-8 border-t border-gray-200 print:mt-6">
              <h4 className="text-xl font-semibold text-gray-800 mb-6 flex items-center print:text-lg">
                <FiUser className="w-6 h-6 mr-3 text-gray-600 print:w-5 print:h-5" />
                Employee Details
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 print:gap-6">
                <div className="bg-gray-50 p-5 rounded-xl border border-gray-100 print:border print:shadow-sm">
                  <div className="flex justify-between mb-3 pb-2 border-b border-gray-200">
                    <span className="text-gray-600">Name</span>
                    <span className="font-medium text-gray-800">{salary.employee.firstName} {salary.employee.lastName}</span>
                  </div>
                  <div className="flex justify-between mb-3">
                    <span className="text-gray-600">Employee Code</span>
                    <span className="font-medium text-gray-800">{salary.employee.employeeCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Designation</span>
                    <span className="font-medium text-gray-800">{salary.employee.designation}</span>
                  </div>
                </div>
                <div className="bg-gray-50 p-5 rounded-xl border border-gray-100 print:border print:shadow-sm">
                  <div className="flex justify-between mb-3 pb-2 border-b border-gray-200">
                    <span className="text-gray-600">Department</span>
                    <span className="font-medium text-gray-800">{salary.employee.department}</span>
                  </div>
                  <div className="flex justify-between mb-3">
                    <span className="text-gray-600">Bank Account</span>
                    <span className="font-medium text-gray-800">{salary.employee.bankAccountNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Bank Name</span>
                    <span className="font-medium text-gray-800">{salary.employee.bankName}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-sm text-gray-500 print:hidden">
          <p>This is a system generated salary statement and does not require a physical signature.</p>
        </div>
      </div>
    </div>
  );
}