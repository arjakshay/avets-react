import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getContactById, updateContact, createContact } from "../../api/contactApi";
import { X, ChevronLeft, Save, User, Phone, Mail, MapPin, Users, Briefcase } from "lucide-react";

export default function ContactForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const [contact, setContact] = useState({
    name: "",
    mobile: "",
    email: "",
    address: "",
    groupName: "",
    companyName: "",
  });

  useEffect(() => {
    if (id) {
      setLoading(true);
      getContactById(id)
        .then((res) => {
          setContact({
            name: "",
            mobile: "",
            email: "",
            address: "",
            groupName: "",
            companyName: "",
            ...res.data,
          });
        })
        .finally(() => setLoading(false));
    }
  }, [id]);

  const validate = () => {
    const errs = {};
    if (!contact.name) errs.name = "Name is required";
    if (!/^0?\d{10}$/.test(contact.mobile)) errs.mobile = "Invalid phone number (must be 10 digits)";
    if (contact.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email)) errs.email = "Invalid email format";
    if (!contact.address) errs.address = "Address is required";
    if (!contact.groupName) errs.groupName = "Group is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setContact((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      if (id) {
        await updateContact(id, contact);
      } else {
        await createContact(contact);
      }
      navigate("/app/contacts");
    } catch (error) {
      console.error("Failed to submit contact", error);
      alert("Submission failed: " + (error?.message || "Unknown error"));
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
            onClick={() => navigate("/app/contacts")}
            className="flex items-center text-gray-600 hover:text-blue-600"
          >
            <ChevronLeft className="w-5 h-5 mr-1" />
            Back to Contacts
          </button>
          <h2 className="text-2xl font-bold text-gray-800">
            {id ? "Edit Contact" : "Create New Contact"}
          </h2>
          <div className="w-24"></div> {/* Spacer for alignment */}
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Form Header */}
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                  <User className="w-5 h-5 mr-2 text-blue-600" />
                  {contact.name || "New Contact"}
                </h3>
                {contact.companyName && (
                  <p className="text-sm text-gray-500 mt-1">
                    {contact.companyName}
                  </p>
                )}
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => navigate("/app/contacts")}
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
              {/* Contact Information Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                    <User className="w-4 h-4 mr-2 text-gray-500" />
                    Name *
                  </label>
                  <input
                    name="name"
                    value={contact.name}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border ${errors.name ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                    <Phone className="w-4 h-4 mr-2 text-gray-500" />
                    Mobile *
                  </label>
                  <input
                    name="mobile"
                    value={contact.mobile}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border ${errors.mobile ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                  />
                  {errors.mobile && (
                    <p className="mt-1 text-sm text-red-600">{errors.mobile}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                    <Mail className="w-4 h-4 mr-2 text-gray-500" />
                    Email
                  </label>
                  <input
                    name="email"
                    value={contact.email}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border ${errors.email ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                    <Users className="w-4 h-4 mr-2 text-gray-500" />
                    Group *
                  </label>
                  <select
                    name="groupName"
                    value={contact.groupName}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border ${errors.groupName ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                    required
                  >
                    <option value="">Select a group</option>
                    <option value="AVETS">AVETS</option>
                    <option value="SEMS">SEMS</option>
                    <option value="CS Jadhav and Associates">CS Jadhav and Associates</option>
                    <option value="White Lilly">White Lilly</option>
                  </select>
                  {errors.groupName && (
                    <p className="mt-1 text-sm text-red-600">{errors.groupName}</p>
                  )}
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                    <Briefcase className="w-4 h-4 mr-2 text-gray-500" />
                    Company Name
                  </label>
                  <input
                    name="companyName"
                    value={contact.companyName}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                    <MapPin className="w-4 h-4 mr-2 text-gray-500" />
                    Address *
                  </label>
                  <textarea
                    name="address"
                    value={contact.address}
                    onChange={handleChange}
                    rows={3}
                    className={`w-full px-4 py-2 border ${errors.address ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                  />
                  {errors.address && (
                    <p className="mt-1 text-sm text-red-600">{errors.address}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Form Footer */}
            <div className="mt-8 pt-6 border-t border-gray-200 flex justify-end">
              <button
                type="button"
                onClick={() => navigate("/app/contacts")}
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
                {loading ? "Processing..." : id ? "Update Contact" : "Create Contact"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}