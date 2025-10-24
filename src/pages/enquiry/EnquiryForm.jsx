import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { 
  getEnquiryById, 
  createEnquiry, 
  updateEnquiry 
} from "../../api/enquiryApi";
import { getCustomers } from "../../api/customerApi";
import Select from "react-select";
import { 
  FiSave, 
  FiX, 
  FiChevronLeft, 
  FiUser, 
  FiMapPin, 
  FiPhone, 
  FiMail, 
  FiDollarSign,
  FiFileText,
  FiTrendingUp,
  FiCheckCircle,
  FiAlertCircle
} from "react-icons/fi";

export default function EnquiryForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [customerLoading, setCustomerLoading] = useState(false);

  const [enquiry, setEnquiry] = useState({
    offerReference: "",
    projectName: "",
    projectLocation: "",
    projectType: "",
    customerId: "",
    customerName: "",
    concernPersonName: "",
    concernPersonEmail: "",
    concernPersonMobile: "",
    valueInINR: "",
    status: "NEW",
    consultantName: "",
    remarks: ""
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setCustomerLoading(true);
      
      try {
        // Fetch customers for dropdown
        const customersResponse = await getCustomers();
        const customersData = customersResponse.data.map(customer => ({
          value: customer.id,
          label: `${customer.customerName} (${customer.customerId})`,
          data: customer
        }));
        setCustomers(customersData);
        
        // If editing, fetch enquiry data
        if (id) {
          const enquiryResponse = await getEnquiryById(id);
          const enquiryData = enquiryResponse.data;
          
          // Find customer from customer ID
          const customer = customersData.find(c => c.value == enquiryData.customerId);
          
          setEnquiry({
            ...enquiryData,
            customerName: customer ? customer.data.customerName : ""
          });
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
        setCustomerLoading(false);
      }
    };
    
    fetchData();
  }, [id]);

  const validate = () => {
    const errs = {};
    
    if (!enquiry.projectName) {
      errs.projectName = "Project name is required";
    }
    
    if (!enquiry.customerId) {
      errs.customerId = "Customer selection is required";
    }
    
    if (enquiry.concernPersonEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.concernPersonEmail)) {
      errs.concernPersonEmail = "Invalid email format";
    }
    
    if (enquiry.concernPersonMobile && !/^0?\d{10}$/.test(enquiry.concernPersonMobile)) {
      errs.concernPersonMobile = "Invalid phone number (10 digits, can start with 0)";
    }
    
    if (enquiry.valueInINR && isNaN(enquiry.valueInINR)) {
      errs.valueInINR = "Value must be a number";
    }
    
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEnquiry(prev => ({ ...prev, [name]: value }));
  };

  const handleCustomerChange = (selectedOption) => {
    setEnquiry(prev => ({
      ...prev,
      customerId: selectedOption ? selectedOption.value : "",
      customerName: selectedOption ? selectedOption.data.customerName : ""
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      if (id) {
        await updateEnquiry(id, enquiry);
      } else {
        await createEnquiry(enquiry);
      }
      navigate("/app/enquiries");
    } catch (error) {
      console.error("Failed to submit enquiry", error);
      alert("Submission failed: " + (error?.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  };

  if (loading && !enquiry.id) {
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
            onClick={() => navigate("/app/enquiries")}
            className="flex items-center text-gray-600 hover:text-blue-600"
          >
            <FiChevronLeft className="w-5 h-5 mr-1" />
            Back to Enquiries
          </button>
          <h2 className="text-2xl font-bold text-gray-800">
            {id ? "Edit Enquiry" : "Create New Enquiry"}
          </h2>
          <div className="w-24"></div> {/* Spacer for alignment */}
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Form Header */}
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  {enquiry.projectName || "New Enquiry"}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  {enquiry.offerReference ? `Reference: ${enquiry.offerReference}` : "New enquiry reference will be generated"}
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => navigate("/app/enquiries")}
                  className="flex items-center text-gray-500 hover:text-gray-700"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Main Form */}
          <form onSubmit={handleSubmit} className="p-6">
            <div className="space-y-6">
              {/* Project Information Section */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <FiFileText className="mr-2" />
                  Project Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Project Name *
                    </label>
                    <input
                      name="projectName"
                      value={enquiry.projectName}
                      onChange={handleChange}
                      className={`w-full px-4 py-2 border ${
                        errors.projectName ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                      required
                    />
                    {errors.projectName && (
                      <p className="mt-1 text-sm text-red-600">{errors.projectName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Project Location
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FiMapPin className="text-gray-400" />
                      </div>
                      <input
                        name="projectLocation"
                        value={enquiry.projectLocation}
                        onChange={handleChange}
                        className="w-full pl-10 px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Project Type
                    </label>
                    <select
                      name="projectType"
                      value={enquiry.projectType}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="">Select Type</option>
                      <option value="Residential">Residential</option>
                      <option value="Commercial">Commercial</option>
                      <option value="Industrial">Industrial</option>
                      <option value="Infrastructure">Infrastructure</option>
                      <option value="Institutional">Institutional</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Offer Reference
                    </label>
                    <input
                      name="offerReference"
                      value={enquiry.offerReference}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                      placeholder="e.g., SD_020/25-26"
                    />
                  </div>
                </div>
              </div>

              {/* Customer Information Section */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <FiUser className="mr-2" />
                  Customer Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Customer *
                    </label>
                    <Select
                      options={customers}
                      value={customers.find(c => c.value === enquiry.customerId) || null}
                      onChange={handleCustomerChange}
                      className="react-select-container"
                      classNamePrefix="react-select"
                      placeholder="Select Customer"
                      isDisabled={customerLoading}
                      isClearable
                      required
                    />
                    {errors.customerId && (
                      <p className="mt-1 text-sm text-red-600">{errors.customerId}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Selected Customer
                    </label>
                    <div className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-md text-sm">
                      {enquiry.customerName || "No customer selected"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Person Section */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <FiUser className="mr-2" />
                  Contact Person Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contact Person Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FiUser className="text-gray-400" />
                      </div>
                      <input
                        name="concernPersonName"
                        value={enquiry.concernPersonName}
                        onChange={handleChange}
                        className="w-full pl-10 px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contact Person Email
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FiMail className="text-gray-400" />
                      </div>
                      <input
                        type="email"
                        name="concernPersonEmail"
                        value={enquiry.concernPersonEmail}
                        onChange={handleChange}
                        className={`w-full pl-10 px-4 py-2 border ${
                          errors.concernPersonEmail ? "border-red-300" : "border-gray-300"
                        } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                      />
                    </div>
                    {errors.concernPersonEmail && (
                      <p className="mt-1 text-sm text-red-600">{errors.concernPersonEmail}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contact Person Mobile
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FiPhone className="text-gray-400" />
                      </div>
                      <input
                        name="concernPersonMobile"
                        value={enquiry.concernPersonMobile}
                        onChange={handleChange}
                        className={`w-full pl-10 px-4 py-2 border ${
                          errors.concernPersonMobile ? "border-red-300" : "border-gray-300"
                        } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                      />
                    </div>
                    {errors.concernPersonMobile && (
                      <p className="mt-1 text-sm text-red-600">{errors.concernPersonMobile}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Financial Information Section */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <span className="mr-2">₹</span>
                  Financial Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Project Value (INR)
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <span className="text-gray-400">₹</span>
                      </div>
                      <input
                        name="valueInINR"
                        value={enquiry.valueInINR}
                        onChange={handleChange}
                        className={`w-full pl-10 px-4 py-2 border ${
                          errors.valueInINR ? "border-red-300" : "border-gray-300"
                        } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                        placeholder="0.00"
                      />
                    </div>
                    {errors.valueInINR && (
                      <p className="mt-1 text-sm text-red-600">{errors.valueInINR}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Status
                    </label>
                    <select
                      name="status"
                      value={enquiry.status}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="NEW">New</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="QUOTATION_SENT">Quotation Sent</option>
                      <option value="FOLLOW_UP">Follow Up</option>
                      <option value="CONVERTED">Converted</option>
                      <option value="LOST">Lost</option>
                      <option value="ON_HOLD">On Hold</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Additional Information Section */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <FiTrendingUp className="mr-2" />
                  Additional Information
                </h3>
                <div className="grid grid-cols-1 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Consultant Name
                    </label>
                    <input
                      name="consultantName"
                      value={enquiry.consultantName}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Remarks
                    </label>
                    <textarea
                      name="remarks"
                      value={enquiry.remarks}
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
                onClick={() => navigate("/app/enquiries")}
                className="mr-3 inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <FiSave className="w-4 h-4 mr-2" />
                {loading ? "Processing..." : id ? "Update Enquiry" : "Create Enquiry"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}