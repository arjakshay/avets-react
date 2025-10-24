import { useEffect, useState } from "react";
import { getEmployeeById } from "../../api/employeeApi";
import { useParams, useNavigate } from "react-router-dom";
import { X, Edit, ChevronRight, Mail, Phone, Calendar, MapPin, DollarSign, User, Building } from "lucide-react";

export default function EmployeeDetail() {
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const response = await getEmployeeById(id);
        setEmployee(response.data);
      } catch (error) {
        console.error("Error fetching employee:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchEmployee();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!employee) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-lg text-gray-600">Employee not found</p>
          <button
            onClick={() => navigate("/app/employees")}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
          >
            Back to Employees
          </button>
        </div>
      </div>
    );
  }

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const StatusBadge = ({ status }) => {
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${status === "ACTIVE" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
        {status === "ACTIVE" ? "Active" : "Inactive"}
      </span>
    );
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex mb-6" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-2">
            <li className="inline-flex items-center">
              <button
                onClick={() => navigate("/app/employees")}
                className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Employees
              </button>
            </li>
            <li>
              <div className="flex items-center">
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">
                  {employee.firstName} {employee.lastName}
                </span>
              </div>
            </li>
          </ol>
        </nav>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                {employee.firstName} {employee.lastName}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Employee Code: {employee.employeeCode}
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => navigate(`/app/employees/edit/${id}`)}
                className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow-sm text-sm"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Employee
              </button>
              <button
                onClick={() => navigate("/app/employees")}
                className="flex items-center text-gray-500 hover:text-gray-700 border border-gray-300 px-4 py-2 rounded-md shadow-sm text-sm bg-white"
              >
                <X className="w-4 h-4 mr-2" />
                Close
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Personal Info Card */}
              <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200 flex items-center">
                  <User className="w-5 h-5 mr-2 text-blue-600" />
                  Personal Information
                </h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </p>
                      <p className="mt-1">
                        <StatusBadge status={employee.status} />
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Employee Code
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {employee.employeeCode}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                      <Mail className="w-4 h-4 mr-1" />
                      Email
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {employee.email || "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                      <Phone className="w-4 h-4 mr-1" />
                      Mobile Number
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {employee.mobileNumber || "-"}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        Date of Birth
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {formatDate(employee.dateOfBirth)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        Date of Joining
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {formatDate(employee.dateOfJoining)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Employment Info Card */}
              <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-800 mb-5 flex items-center">
                  <Building className="w-5 h-5 mr-2 text-blue-600" />
                  Employment Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                  <div className="bg-gray-50 p-3 rounded-md">
                    <div className="flex items-center">
                      <User className="w-4 h-4 text-gray-500 mr-2" />
                      <span className="text-xs font-medium text-gray-500 uppercase">Designation</span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {employee.designation || "-"}
                    </p>
                  </div>

                  <div className="bg-gray-50 p-3 rounded-md">
                    <div className="flex items-center">
                      <Building className="w-4 h-4 text-gray-500 mr-2" />
                      <span className="text-xs font-medium text-gray-500 uppercase">Department</span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {employee.department || "-"}
                    </p>
                  </div>

                  <div className="bg-gray-50 p-3 rounded-md">
                    <div className="flex items-center">
                      <DollarSign className="w-4 h-4 text-gray-500 mr-2" />
                      <span className="text-xs font-medium text-gray-500 uppercase">Salary</span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {employee.salary ? `₹${employee.salary.toLocaleString('en-IN')}` : "-"}
                    </p>
                  </div>
                </div>

                {/* Bank Information */}
                <div className="border-t border-gray-200 pt-5">
                  <h4 className="text-md font-semibold text-gray-700 mb-3">Bank Information</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-blue-50 p-3 rounded-md border border-blue-100">
                      <p className="text-xs font-medium text-gray-500 uppercase">Bank Account</p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {employee.bankAccountNumber || "-"}
                      </p>
                    </div>
                    <div className="bg-blue-50 p-3 rounded-md border border-blue-100">
                      <p className="text-xs font-medium text-gray-500 uppercase">Bank Name</p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {employee.bankName || "-"}
                      </p>
                    </div>
                    <div className="bg-blue-50 p-3 rounded-md border border-blue-100">
                      <p className="text-xs font-medium text-gray-500 uppercase">IFSC Code</p>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {employee.ifscCode || "-"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Sections */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
              {/* Identification Details */}
              <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Identification Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-3 rounded-md">
                    <p className="text-xs font-medium text-gray-500 uppercase">PAN Number</p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {employee.panNumber || "-"}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-md">
                    <p className="text-xs font-medium text-gray-500 uppercase">Aadhaar Number</p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      {employee.aadhaarNumber || "-"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Address Information */}
              <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <MapPin className="w-5 h-5 mr-2 text-blue-600" />
                  Address Information
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Current Address</h4>
                    <div className="bg-gray-50 p-3 rounded-md">
                      <p className="text-sm text-gray-800">
                        {employee.currentAddress || "Not specified"}
                      </p>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Permanent Address</h4>
                    <div className="bg-gray-50 p-3 rounded-md">
                      <p className="text-sm text-gray-800">
                        {employee.permanentAddress || "Not specified"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}