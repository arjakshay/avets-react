import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createSalary, getEmployeeById } from "../../api/employeeApi";
import { X, Save, ChevronLeft, DollarSign, Calendar } from "lucide-react";

export default function CreateSalary() {
  const { employeeId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [employee, setEmployee] = useState(null);
  const [errors, setErrors] = useState({});

  const [salaryData, setSalaryData] = useState({
    employeeId: employeeId ? parseInt(employeeId) : "",
    salaryMonth: "",
    basicSalary: "",
    hra: "",
    conveyanceAllowance: "",
    medicalAllowance: "",
    specialAllowance: "",
    otherAllowances: "",
    professionalTax: "",
    tds: "",
    pfDeduction: "",
    esiDeduction: "",
    otherDeductions: ""
  });

  useEffect(() => {
    if (employeeId) {
      fetchEmployeeDetails();
    }
  }, [employeeId]);

  const fetchEmployeeDetails = async () => {
    try {
      const response = await getEmployeeById(employeeId);
      setEmployee(response.data);
    } catch (error) {
      console.error("Error fetching employee details:", error);
    }
  };

  const validate = () => {
    const errs = {};
    
    if (!salaryData.salaryMonth) {
      errs.salaryMonth = "Salary month is required";
    }
    
    if (!salaryData.basicSalary || salaryData.basicSalary <= 0) {
      errs.basicSalary = "Basic salary must be greater than 0";
    }
    
    // Validate other numeric fields
    const numericFields = [
      'hra', 'conveyanceAllowance', 'medicalAllowance', 
      'specialAllowance', 'otherAllowances', 'professionalTax',
      'tds', 'pfDeduction', 'esiDeduction', 'otherDeductions'
    ];
    
    numericFields.forEach(field => {
      if (salaryData[field] && isNaN(salaryData[field])) {
        errs[field] = "Must be a valid number";
      }
    });

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSalaryData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when field is updated
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const handleNumericChange = (e) => {
    const { name, value } = e.target;
    // Allow only numbers and decimal point
    const numericValue = value.replace(/[^0-9.]/g, '');
    setSalaryData(prev => ({
      ...prev,
      [name]: numericValue
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const calculateTotalAllowances = () => {
    const {
      hra,
      conveyanceAllowance,
      medicalAllowance,
      specialAllowance,
      otherAllowances
    } = salaryData;
    
    return [hra, conveyanceAllowance, medicalAllowance, specialAllowance, otherAllowances]
      .map(val => parseFloat(val) || 0)
      .reduce((sum, val) => sum + val, 0);
  };

  const calculateTotalDeductions = () => {
    const {
      professionalTax,
      tds,
      pfDeduction,
      esiDeduction,
      otherDeductions
    } = salaryData;
    
    return [professionalTax, tds, pfDeduction, esiDeduction, otherDeductions]
      .map(val => parseFloat(val) || 0)
      .reduce((sum, val) => sum + val, 0);
  };

  const calculateGrossSalary = () => {
    const basicSalary = parseFloat(salaryData.basicSalary) || 0;
    return basicSalary + calculateTotalAllowances();
  };

  const calculateNetSalary = () => {
    const grossSalary = calculateGrossSalary();
    const deductions = calculateTotalDeductions();
    return grossSalary - deductions;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) return;

    setLoading(true);
    try {
      // Convert string values to numbers
      const payload = {
        ...salaryData,
        employeeId: parseInt(salaryData.employeeId),
        basicSalary: parseFloat(salaryData.basicSalary),
        hra: parseFloat(salaryData.hra) || 0,
        conveyanceAllowance: parseFloat(salaryData.conveyanceAllowance) || 0,
        medicalAllowance: parseFloat(salaryData.medicalAllowance) || 0,
        specialAllowance: parseFloat(salaryData.specialAllowance) || 0,
        otherAllowances: parseFloat(salaryData.otherAllowances) || 0,
        professionalTax: parseFloat(salaryData.professionalTax) || 0,
        tds: parseFloat(salaryData.tds) || 0,
        pfDeduction: parseFloat(salaryData.pfDeduction) || 0,
        esiDeduction: parseFloat(salaryData.esiDeduction) || 0,
        otherDeductions: parseFloat(salaryData.otherDeductions) || 0
      };

      await createSalary(payload);
      
      // Navigate back to employee detail or salaries list
      navigate(`/app/employees/${employeeId}/salaries`);
    } catch (error) {
      console.error("Failed to create salary:", error);
      alert("Failed to create salary: " + (error.response?.data?.message || error.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  };

  const getCurrentMonth = () => {
    const now = new Date();
    return now.toISOString().slice(0, 7);
  };

  if (!employeeId) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-700">Employee ID is required to create salary.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        {/* Header with breadcrumb */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-gray-600 hover:text-blue-600"
          >
            <ChevronLeft className="w-5 h-5 mr-1" />
            Back
          </button>
          <h2 className="text-2xl font-bold text-gray-800">
            Create Salary Record
          </h2>
          <div className="w-24"></div> {/* Spacer for alignment */}
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Form Header */}
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  {employee ? `${employee.firstName} ${employee.lastName}` : "Employee Salary"}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  Employee Code: {employee?.employeeCode || "Loading..."}
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => navigate(-1)}
                  className="flex items-center text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Main Form */}
          <form onSubmit={handleSubmit} className="p-6">
            <div className="space-y-6">
              {/* Basic Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <Calendar className="w-5 h-5 mr-2 text-blue-600" />
                  Salary Period Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Salary Month *
                    </label>
                    <input
                      type="month"
                      name="salaryMonth"
                      value={salaryData.salaryMonth}
                      onChange={handleChange}
                      className={`w-full px-4 py-2 border ${
                        errors.salaryMonth ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                      required
                      max={getCurrentMonth()}
                    />
                    {errors.salaryMonth && (
                      <p className="mt-1 text-sm text-red-600">{errors.salaryMonth}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Earnings Section */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <span className="w-5 h-5 mr-2 text-green-600 text-xl font-semibold">₹</span>
                  {/* <DollarSign className="w-5 h-5 mr-2 text-green-600" /> */}
                  Earnings
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Basic Salary *
                    </label>
                    <input
                      type="text"
                      name="basicSalary"
                      value={salaryData.basicSalary}
                      onChange={handleNumericChange}
                      className={`w-full px-4 py-2 border ${
                        errors.basicSalary ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                      required
                      placeholder="0.00"
                    />
                    {errors.basicSalary && (
                      <p className="mt-1 text-sm text-red-600">{errors.basicSalary}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      HRA
                    </label>
                    <input
                      type="text"
                      name="hra"
                      value={salaryData.hra}
                      onChange={handleNumericChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Conveyance Allowance
                    </label>
                    <input
                      type="text"
                      name="conveyanceAllowance"
                      value={salaryData.conveyanceAllowance}
                      onChange={handleNumericChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Medical Allowance
                    </label>
                    <input
                      type="text"
                      name="medicalAllowance"
                      value={salaryData.medicalAllowance}
                      onChange={handleNumericChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Special Allowance
                    </label>
                    <input
                      type="text"
                      name="specialAllowance"
                      value={salaryData.specialAllowance}
                      onChange={handleNumericChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Other Allowances
                    </label>
                    <input
                      type="text"
                      name="otherAllowances"
                      value={salaryData.otherAllowances}
                      onChange={handleNumericChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                {/* Total Allowances */}
                <div className="mt-4 p-3 bg-gray-50 rounded-md border border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Total Allowances:</span>
                    <span className="text-lg font-semibold text-green-600">
                      ₹{calculateTotalAllowances().toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-sm font-medium text-gray-700">Gross Salary:</span>
                    <span className="text-lg font-semibold text-blue-600">
                      ₹{calculateGrossSalary().toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </div>

              {/* Deductions Section */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <span className="w-5 h-5 mr-2 text-red-600 text-xl font-semibold">₹</span>
                  {/* <DollarSign className="w-5 h-5 mr-2 text-red-600" /> */}
                  Deductions
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Professional Tax
                    </label>
                    <input
                      type="text"
                      name="professionalTax"
                      value={salaryData.professionalTax}
                      onChange={handleNumericChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      TDS
                    </label>
                    <input
                      type="text"
                      name="tds"
                      value={salaryData.tds}
                      onChange={handleNumericChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      PF Deduction
                    </label>
                    <input
                      type="text"
                      name="pfDeduction"
                      value={salaryData.pfDeduction}
                      onChange={handleNumericChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      ESI Deduction
                    </label>
                    <input
                      type="text"
                      name="esiDeduction"
                      value={salaryData.esiDeduction}
                      onChange={handleNumericChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.00"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Other Deductions
                    </label>
                    <input
                      type="text"
                      name="otherDeductions"
                      value={salaryData.otherDeductions}
                      onChange={handleNumericChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                {/* Total Deductions */}
                <div className="mt-4 p-3 bg-gray-50 rounded-md border border-gray-200">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Total Deductions:</span>
                    <span className="text-lg font-semibold text-red-600">
                      ₹{calculateTotalDeductions().toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              </div>

              {/* Summary Section */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Salary Summary</h3>
                <div className="bg-blue-50 p-4 rounded-md border border-blue-200">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Gross Salary</p>
                      <p className="text-xl font-bold text-blue-800">
                        ₹{calculateGrossSalary().toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Total Deductions</p>
                      <p className="text-xl font-bold text-red-800">
                        ₹{calculateTotalDeductions().toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div className="md:col-span-2 border-t border-blue-200 pt-4">
                      <p className="text-sm text-gray-600">Net Salary</p>
                      <p className="text-2xl font-bold text-green-800">
                        ₹{calculateNetSalary().toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Form Footer */}
            <div className="mt-8 pt-6 border-t border-gray-200 flex justify-end">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="mr-3 inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <Save className="w-4 h-4 mr-2" />
                {loading ? "Creating..." : "Create Salary Record"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}