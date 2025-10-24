import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FiPlus, 
  FiEye, 
  FiEdit, 
  FiFilter, 
  FiRefreshCw, 
  FiChevronLeft, 
  FiChevronRight, 
  FiArrowUp, 
  FiArrowDown, 
  FiX,
  FiUser,
  FiUsers,
  FiBriefcase,
  FiPhone,
  FiMail,
  FiMapPin,
  FiFileText,
  FiSearch,
  FiDownload,
  FiXCircle
} from "react-icons/fi";
import { BsThreeDotsVertical } from "react-icons/bs";
import { getContacts } from "../../api/contactApi";
import AuditTrailDrawer from "../../components/AuditTrailDrawer";
import ExcelJS from 'exceljs';

const PAGE_SIZE = 25;
const SORTABLE_KEYS = ["name", "mobile", "email", "groupName", "companyName"];

export default function ContactList() {
  const [contacts, setContacts] = useState([]);
  const [sortedBy, setSortedBy] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");
  const [filters, setFilters] = useState({ 
    name: "", 
    groupName: "", 
    company: "" 
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);

  const [showDrawer, setShowDrawer] = useState(false);
  const [auditEntity, setAuditEntity] = useState({ name: "", id: null });

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const response = await getContacts();
      setContacts(response.data);
    } catch (err) {
      console.error("❌ Error fetching contacts:", err);
    } finally {
      setLoading(false);
    }
  };

  const openAudit = (name, id) => {
    setAuditEntity({ name, id });
    setShowDrawer(true);
  };

  const handleSort = (key) => {
    if (!SORTABLE_KEYS.includes(key)) return;
    const order = sortedBy === key && sortOrder === "asc" ? "desc" : "asc";
    setSortedBy(key);
    setSortOrder(order);
  };

  const renderArrow = (key) => {
    if (sortedBy !== key) return null;
    return sortOrder === "asc" ? <FiArrowUp className="inline ml-1" size={14} /> : <FiArrowDown className="inline ml-1" size={14} />;
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ name: "", groupName: "", company: "" });
  };

  const toggleDropdown = (id) => {
    setDropdownOpen(dropdownOpen === id ? null : id);
  };

  const filteredContacts = contacts.filter((contact) => {
    const nameMatch =
      filters.name.length < 3 ||
      contact.name?.toLowerCase().includes(filters.name.toLowerCase());
    const groupMatch =
      filters.groupName.length < 3 ||
      contact.groupName?.toLowerCase().includes(filters.groupName.toLowerCase());
    const companyMatch =
      filters.company.length < 3 ||
      (contact.companyName && contact.companyName.toLowerCase().includes(filters.company.toLowerCase()));
    return nameMatch && groupMatch && companyMatch;
  });

  const sortedContacts = [...filteredContacts].sort((a, b) => {
    const aValue = a[sortedBy]?.toString().toLowerCase() || "";
    const bValue = b[sortedBy]?.toString().toLowerCase() || "";
    if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
    if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const paginatedContacts = sortedContacts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(sortedContacts.length / PAGE_SIZE);

  const handleExport = async () => {
    try {
      setExportLoading(true);
      
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Contacts');

      // Define columns
      worksheet.columns = [
        { header: 'Name', key: 'name', width: 25 },
        { header: 'Mobile', key: 'mobile', width: 15 },
        { header: 'Email', key: 'email', width: 25 },
        { header: 'Address', key: 'address', width: 30 },
        { header: 'Group', key: 'group', width: 20 },
        { header: 'Company', key: 'company', width: 25 }
      ];

      // Style the header row
      worksheet.getRow(1).font = { bold: true };
      worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' }
      };

      // Add data rows
      filteredContacts.forEach(contact => {
        worksheet.addRow({
          name: contact.name,
          mobile: contact.mobile,
          email: contact.email || '',
          address: contact.address || '',
          group: contact.groupName || '',
          company: contact.companyName || ''
        });
      });

      // Auto-fit columns
      worksheet.columns.forEach(column => {
        column.width = Math.max(column.width || 0, column.header.length + 2);
      });

      // Generate buffer
      const buffer = await workbook.xlsx.writeBuffer();
      
      // Create blob and download
      const blob = new Blob([buffer], { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      });
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'ContactMaster.xlsx';
      document.body.appendChild(link);
      link.click();
      
      // Clean up
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
      
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Failed to export Excel file. Please try again.');
    } finally {
      setExportLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="px-6 pt-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Contact Master</h1>
            <p className="text-gray-600 mt-1">View and manage all contact records</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchContacts}
              className="flex items-center bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-lg shadow-sm transition-colors"
            >
              <FiRefreshCw className="mr-2" size={16} />
              Refresh
            </button>
            <button
              onClick={handleExport}
              disabled={exportLoading}
              className="flex items-center bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-lg shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {exportLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Exporting...
                </>
              ) : (
                <>
                  <FiDownload className="mr-2" size={16} />
                  Export Excel
                </>
              )}
            </button>
            <Link to="/app/contacts/new">
              <button className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg shadow-sm transition-colors">
                <FiPlus className="mr-2" size={16} />
                New Contact
              </button>
            </Link>
          </div>
        </div>

        {/* Filters Toggle */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Contact Records</h2>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center text-sm text-gray-600 hover:text-gray-800 transition-colors"
          >
            <FiFilter className="mr-1" size={16} />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm mb-6 transition-all duration-300">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contact Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiUser className="text-gray-400" size={14} />
                  </div>
                  <input 
                    name="name" 
                    value={filters.name} 
                    onChange={handleFilterChange} 
                    placeholder="Search name (min 3 chars)" 
                    className="pl-10 w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" 
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Group</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiUsers className="text-gray-400" size={14} />
                  </div>
                  <input 
                    name="groupName" 
                    value={filters.groupName} 
                    onChange={handleFilterChange} 
                    placeholder="Search group (min 3 chars)" 
                    className="pl-10 w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" 
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiBriefcase className="text-gray-400" size={14} />
                  </div>
                  <input 
                    name="company" 
                    value={filters.company} 
                    onChange={handleFilterChange} 
                    placeholder="Search company (min 3 chars)" 
                    className="pl-10 w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" 
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end mt-5">
              <button
                onClick={clearFilters}
                className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors mr-2"
              >
                Clear Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Table Container */}
      <div className="px-6 pb-6">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th 
                    onClick={() => handleSort("name")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Name
                      {renderArrow("name")}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort("mobile")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Mobile
                      {renderArrow("mobile")}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort("email")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Email
                      {renderArrow("email")}
                    </div>
                  </th>
                  {/* <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Address
                  </th> */}
                  <th 
                    onClick={() => handleSort("groupName")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Group
                      {renderArrow("groupName")}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort("companyName")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Company
                      {renderArrow("companyName")}
                    </div>
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center">
                      <div className="flex justify-center">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
                      </div>
                      <p className="mt-3 text-gray-600">Loading contacts...</p>
                    </td>
                  </tr>
                ) : paginatedContacts.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="p-3 bg-gray-100 rounded-full mb-4">
                          <FiUser className="h-8 w-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-1">No contacts found</h3>
                        <p className="text-gray-500 max-w-md text-center">
                          {Object.values(filters).some(Boolean)
                            ? "Try adjusting your search or filter to find what you're looking for."
                            : "Get started by creating a new contact."}
                        </p>
                        {!Object.values(filters).some(Boolean) && (
                          <div className="mt-6">
                            <Link to="/app/contacts/new">
                              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">
                                <FiPlus className="-ml-1 mr-2 h-5 w-5" />
                                New Contact
                              </button>
                            </Link>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedContacts.map((contact) => (
                    <tr 
                      key={contact.id} 
                      className="hover:bg-gray-50/80 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {contact.name}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {contact.mobile}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {contact.email || '-'}
                        </div>
                      </td>
                      {/* <td className="px-6 py-4 text-sm text-gray-500">
                        {contact.address || '-'}
                      </td> */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {contact.groupName || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {contact.companyName || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end">
                          <div className="relative inline-block text-left">
                            <button
                              onClick={() => toggleDropdown(contact.id)}
                              className="inline-flex justify-center w-9 h-9 rounded-lg items-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 focus:outline-none transition-colors"
                            >
                              <BsThreeDotsVertical />
                            </button>

                            {dropdownOpen === contact.id && (
                              <div className="origin-top-right absolute right-0 mt-1 w-48 rounded-lg shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-10 border border-gray-200 animate-fade-in">
                                <div className="py-1" role="menu" aria-orientation="vertical">
                                  <Link
                                    to={`/app/contacts/${contact.id}`}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                    role="menuitem"
                                    onClick={() => setDropdownOpen(null)}
                                  >
                                    <FiEye className="mr-3" size={16} />
                                    View Details
                                  </Link>

                                  <Link
                                    to={`/app/contacts/edit/${contact.id}`}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                    role="menuitem"
                                    onClick={() => setDropdownOpen(null)}
                                  >
                                    <FiEdit className="mr-3" size={16} />
                                    Edit Contact
                                  </Link>

                                  <button
                                    onClick={() => {
                                      openAudit("Contact", contact.id);
                                      setDropdownOpen(null);
                                    }}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                    role="menuitem"
                                  >
                                    <FiFileText className="mr-3" size={16} />
                                    View Audit Trail
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 bg-white border-t border-gray-200">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 transition-colors"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  disabled={page === totalPages}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 transition-colors"
                >
                  Next
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Showing <span className="font-medium">{(page - 1) * PAGE_SIZE + 1}</span> to{' '}
                    <span className="font-medium">{Math.min(page * PAGE_SIZE, sortedContacts.length)}</span> of{' '}
                    <span className="font-medium">{sortedContacts.length}</span> results
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                    <button
                      onClick={() => setPage(1)}
                      disabled={page === 1}
                      className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 transition-colors"
                    >
                      <span className="sr-only">First</span>
                      <FiChevronLeft className="h-5 w-5" />
                      <FiChevronLeft className="h-5 w-5 -ml-2" />
                    </button>
                    <button
                      onClick={() => setPage((p) => Math.max(p - 1, 1))}
                      disabled={page === 1}
                      className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 transition-colors"
                    >
                      <span className="sr-only">Previous</span>
                      <FiChevronLeft className="h-5 w-5" />
                    </button>
                    <div className="flex items-center px-4">
                      <span className="text-sm text-gray-700">
                        Page <span className="font-medium">{page}</span> of <span className="font-medium">{totalPages}</span>
                      </span>
                    </div>
                    <button
                      onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                      disabled={page === totalPages}
                      className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 transition-colors"
                    >
                      <span className="sr-only">Next</span>
                      <FiChevronRight className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => setPage(totalPages)}
                      disabled={page === totalPages}
                      className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 transition-colors"
                    >
                      <span className="sr-only">Last</span>
                      <FiChevronRight className="h-5 w-5" />
                      <FiChevronRight className="h-5 w-5 -ml-2" />
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Audit Drawer */}
      {showDrawer && (
        <AuditTrailDrawer
          entityName={auditEntity.name}
          entityId={auditEntity.id}
          onClose={() => setShowDrawer(false)}
        />
      )}

      {/* Add custom animation styles */}
      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
      `}</style>
    </div>
  );
}