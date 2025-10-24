import { useEffect, useState } from "react";
import { getCustomerById } from "../../api/customerApi";
import { useParams, useNavigate } from "react-router-dom";
import { X, Edit, ChevronRight, CreditCard, Building, MapPin, Phone, Mail, User, Shield } from "lucide-react";

export default function CustomerDetail() {
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCustomer = async () => {
      try {
        const response = await getCustomerById(id);
        setCustomer(response.data);
      } catch (error) {
        console.error("Error fetching customer:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCustomer();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-lg text-gray-600">Customer not found</p>
          <button
            onClick={() => navigate("/app/customers")}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
          >
            Back to Customers
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex mb-6" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-2">
            <li className="inline-flex items-center">
              <button
                onClick={() => navigate("/app/customers")}
                className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Customers
              </button>
            </li>
            <li>
              <div className="flex items-center">
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">
                  {customer.customerName}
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
                {customer.customerName}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Customer ID: {customer.customerId}
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => navigate(`/app/customers/edit/${id}`)}
                className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow-sm text-sm"
              >
                <Edit className="w-4 h-4 mr-2" />
                Edit Customer
              </button>
              <button
                onClick={() => navigate("/app/customers")}
                className="flex items-center text-gray-500 hover:text-gray-700 border border-gray-300 px-4 py-2 rounded-md shadow-sm text-sm bg-white"
              >
                <X className="w-4 h-4 mr-2" />
                Close
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="p-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* General Info Card */}
              <div className="lg:col-span-2 space-y-8">
                {/* General Information */}
                <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200 flex items-center">
                    <Building className="w-5 h-5 mr-2 text-blue-600" />
                    General Information
                  </h3>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                          GST ID
                        </p>
                        <p className="mt-1 text-sm font-medium text-gray-900">
                          {customer.gstId || "-"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </p>
                        <p className="mt-1">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              customer.status === 1
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {customer.status === 1 ? "Active" : "Inactive"}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                          <Mail className="w-3 h-3 mr-1" />
                          Email
                        </p>
                        <p className="mt-1 text-sm font-medium text-gray-900">
                          {customer.email || "-"}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                          <Phone className="w-3 h-3 mr-1" />
                          Phone
                        </p>
                        <p className="mt-1 text-sm font-medium text-gray-900">
                          {customer.contactNo || "-"}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider flex items-center">
                          <User className="w-3 h-3 mr-1" />
                          Contact Person
                        </p>
                        <p className="mt-1 text-sm font-medium text-gray-900">
                          {customer.contactPerson || "-"}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Designation
                        </p>
                        <p className="mt-1 text-sm font-medium text-gray-900">
                          {customer.designation || "-"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Location Card */}
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                      <MapPin className="w-5 h-5 text-blue-600 mr-2" />
                      Location Information
                    </h3>
                  </div>

                  {/* Address Block */}
                  <div className="bg-blue-50 p-4 rounded-lg mb-5 border border-blue-100">
                    <div className="flex items-start">
                      <MapPin className="w-5 h-5 text-blue-500 mt-0.5 mr-3 flex-shrink-0" />
                      <div>
                        <h4 className="text-sm font-medium text-gray-700 mb-1">Primary Address</h4>
                        <p className="text-sm text-gray-800">
                          {customer.address || "Not specified"}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          {[customer.city, customer.state, customer.pinCode].filter(Boolean).join(', ')}
                        </p>
                        <p className="text-sm text-gray-600">
                          {customer.country || ""}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Location Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-3 rounded-md">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 text-gray-500 mr-2" />
                        <span className="text-xs font-medium text-gray-500 uppercase">Location</span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {customer.location || "-"}
                      </p>
                    </div>

                    <div className="bg-gray-50 p-3 rounded-md">
                      <div className="flex items-center">
                        <Phone className="w-4 h-4 text-gray-500 mr-2" />
                        <span className="text-xs font-medium text-gray-500 uppercase">Contact No</span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {customer.contactNo || "-"}
                      </p>
                    </div>

                    <div className="bg-gray-50 p-3 rounded-md">
                      <div className="flex items-center">
                        <Mail className="w-4 h-4 text-gray-500 mr-2" />
                        <span className="text-xs font-medium text-gray-500 uppercase">Email</span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {customer.email || "-"}
                      </p>
                    </div>

                    <div className="bg-gray-50 p-3 rounded-md">
                      <div className="flex items-center">
                        <Shield className="w-4 h-4 text-gray-500 mr-2" />
                        <span className="text-xs font-medium text-gray-500 uppercase">GST ID</span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-gray-900">
                        {customer.gstId || "-"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Details Card */}
              <div className="space-y-8">
                <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200 flex items-center">
                    <CreditCard className="w-5 h-5 mr-2 text-green-600" />
                    Payment Details
                  </h3>
                  <div className="space-y-4">
                    {customer.paymentDetails ? (
                      <div className="bg-white p-4 rounded-md border border-gray-200">
                        <p className="text-sm text-gray-800 whitespace-pre-wrap">
                          {customer.paymentDetails}
                        </p>
                      </div>
                    ) : (
                      <div className="bg-yellow-50 p-4 rounded-md border border-yellow-200 text-center">
                        <CreditCard className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                        <p className="text-sm text-yellow-700">
                          No payment details available
                        </p>
                        <p className="text-xs text-yellow-600 mt-1">
                          Add payment terms and conditions
                        </p>
                      </div>
                    )}
                    
                    {/* Common Payment Terms Summary */}
                    {/* <div className="bg-blue-50 p-3 rounded-md border border-blue-100">
                      <h4 className="text-sm font-medium text-blue-800 mb-2">Common Payment Terms</h4>
                      <ul className="text-xs text-blue-700 space-y-1">
                        <li>• 30 days from invoice date</li>
                        <li>• 45 days PDC (Post Dated Cheque)</li>
                        <li>• Advance payment required</li>
                        <li>• 50% advance, 50% on delivery</li>
                      </ul>
                    </div> */}
                  </div>
                </div>

                {/* Quick Stats Card */}
                <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-700 mb-4 pb-2 border-b border-gray-200">
                    Customer Summary
                  </h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Status</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        customer.status === 1 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                      }`}>
                        {customer.status === 1 ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">GST Registered</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        customer.gstId ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
                      }`}>
                        {customer.gstId ? "Yes" : "No"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Contact Person</span>
                      <span className="text-sm font-medium text-gray-900">
                        {customer.contactPerson ? "Yes" : "No"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Additional Information */}
            <div className="mt-8">
              <div className="bg-gray-50 p-5 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">
                  Additional Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Created Information</p>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>Created By: {customer.createdBy || "System"}</p>
                      <p>Created At: {customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : "-"}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Last Updated</p>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>Updated By: {customer.updatedBy || "-"}</p>
                      <p>Updated At: {customer.updatedAt ? new Date(customer.updatedAt).toLocaleDateString() : "-"}</p>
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