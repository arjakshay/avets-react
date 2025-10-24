import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getEmployeeById,
  updateEmployee,
  createEmployee,
} from "../../api/employeeApi";
import { X, ChevronLeft, Save } from "lucide-react";

export default function EmployeeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const [employee, setEmployee] = useState({
    employeeCode: "",
    firstName: "",
    lastName: "",
    email: "",
    mobileNumber: "",
    dateOfJoining: "",
    dateOfBirth: "",
    designation: "",
    department: "",
    salary: 0,
    bankAccountNumber: "",
    bankName: "",
    ifscCode: "",
    panNumber: "",
    aadhaarNumber: "",
    currentAddress: "",
    permanentAddress: "",
    status: "ACTIVE",
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (id) {
          const res = await getEmployeeById(id);
          setEmployee({
            ...res.data,
            dateOfJoining: res.data.dateOfJoining ? res.data.dateOfJoining.split('T')[0] : "",
            dateOfBirth: res.data.dateOfBirth ? res.data.dateOfBirth.split('T')[0] : "",
          });
        }
      } catch (error) {
        console.error("Error fetching employee data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const validate = () => {
    const errs = {};
    if (!employee.firstName) {
      errs.firstName = "First name is required";
    }
    if (!employee.lastName) {
      errs.lastName = "Last name is required";
    }
    if (!employee.email) {
      errs.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(employee.email)) {
      errs.email = "Invalid email format";
    }
    if (!employee.mobileNumber) {
      errs.mobileNumber = "Mobile number is required";
    }
    if (!employee.dateOfJoining) {
      errs.dateOfJoining = "Date of joining is required";
    }
    if (!employee.designation) {
      errs.designation = "Designation is required";
    }
    if (!employee.department) {
      errs.department = "Department is required";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEmployee((prev) => ({ ...prev, [name]: value }));
  };

  const handleStatusChange = (e) => {
    setEmployee((prev) => ({ ...prev, status: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      if (id) {
        await updateEmployee(id, employee);
      } else {
        await createEmployee(employee);
      }
      navigate("/app/employees");
    } catch (error) {
      console.error("Failed to submit employee", error);
      alert("Submission failed: " + (error?.response?.data?.message || error?.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  };

  if (loading && id) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        {/* Header with breadcrumb */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate("/app/employees")}
            className="flex items-center text-gray-600 hover:text-blue-600"
          >
            <ChevronLeft className="w-5 h-5 mr-1" />
            Back to Employees
          </button>
          <h2 className="text-2xl font-bold text-gray-800">
            {id ? "Edit Employee" : "Create New Employee"}
          </h2>
          <div className="w-24"></div> {/* Spacer for alignment */}
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Form Header */}
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  {employee.firstName && employee.lastName 
                    ? `${employee.firstName} ${employee.lastName}` 
                    : "New Employee"}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  Employee Code: {employee.employeeCode || "Will be generated"}
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => navigate("/app/employees")}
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
              {/* Personal Information Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Personal Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      First Name *
                    </label>
                    <input
                      name="firstName"
                      value={employee.firstName}
                      onChange={handleChange}
                      className={`w-full px-4 py-2 border ${
                        errors.firstName ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                      required
                    />
                    {errors.firstName && (
                      <p className="mt-1 text-sm text-red-600">{errors.firstName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Last Name *
                    </label>
                    <input
                      name="lastName"
                      value={employee.lastName}
                      onChange={handleChange}
                      className={`w-full px-4 py-2 border ${
                        errors.lastName ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                      required
                    />
                    {errors.lastName && (
                      <p className="mt-1 text-sm text-red-600">{errors.lastName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={employee.email}
                      onChange={handleChange}
                      className={`w-full px-4 py-2 border ${
                        errors.email ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                      required
                    />
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Mobile Number *
                    </label>
                    <input
                      name="mobileNumber"
                      value={employee.mobileNumber}
                      onChange={handleChange}
                      className={`w-full px-4 py-2 border ${
                        errors.mobileNumber ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                      required
                    />
                    {errors.mobileNumber && (
                      <p className="mt-1 text-sm text-red-600">{errors.mobileNumber}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      name="dateOfBirth"
                      value={employee.dateOfBirth}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date of Joining *
                    </label>
                    <input
                      type="date"
                      name="dateOfJoining"
                      value={employee.dateOfJoining}
                      onChange={handleChange}
                      className={`w-full px-4 py-2 border ${
                        errors.dateOfJoining ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                      required
                    />
                    {errors.dateOfJoining && (
                      <p className="mt-1 text-sm text-red-600">{errors.dateOfJoining}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Employment Information Section */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Employment Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Designation *
                    </label>
                    <input
                      name="designation"
                      value={employee.designation}
                      onChange={handleChange}
                      className={`w-full px-4 py-2 border ${
                        errors.designation ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                      required
                    />
                    {errors.designation && (
                      <p className="mt-1 text-sm text-red-600">{errors.designation}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Department *
                    </label>
                    <input
                      name="department"
                      value={employee.department}
                      onChange={handleChange}
                      className={`w-full px-4 py-2 border ${
                        errors.department ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                      required
                    />
                    {errors.department && (
                      <p className="mt-1 text-sm text-red-600">{errors.department}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Salary (₹)
                    </label>
                    <input
                      type="number"
                      name="salary"
                      value={employee.salary}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <select
                      name="status"
                      value={employee.status}
                      onChange={handleStatusChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Bank Information Section */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Bank Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Bank Account Number
                    </label>
                    <input
                      name="bankAccountNumber"
                      value={employee.bankAccountNumber}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Bank Name
                    </label>
                    <input
                      name="bankName"
                      value={employee.bankName}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      IFSC Code
                    </label>
                    <input
                      name="ifscCode"
                      value={employee.ifscCode}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Identification Details Section */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Identification Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      PAN Number
                    </label>
                    <input
                      name="panNumber"
                      value={employee.panNumber}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Aadhaar Number
                    </label>
                    <input
                      name="aadhaarNumber"
                      value={employee.aadhaarNumber}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Address Information Section */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Address Information</h3>
                <div className="grid grid-cols-1 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Current Address
                    </label>
                    <textarea
                      name="currentAddress"
                      value={employee.currentAddress}
                      onChange={handleChange}
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Permanent Address
                    </label>
                    <textarea
                      name="permanentAddress"
                      value={employee.permanentAddress}
                      onChange={handleChange}
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Form Footer */}
            <div className="mt-8 pt-6 border-t border-gray-200 flex justify-end">
              <button
                type="button"
                onClick={() => navigate("/app/employees")}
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
                {loading ? "Processing..." : id ? "Update Employee" : "Create Employee"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}