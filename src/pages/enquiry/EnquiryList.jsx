import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
    FiUser,
    FiFileText,
    FiSearch,
    FiXCircle,
    FiCheckCircle,
    FiDollarSign,
    FiTrendingUp,
    FiClock,
    FiTrash2,
    FiRotateCw,
    FiDownload
} from "react-icons/fi";
import { BsThreeDotsVertical } from "react-icons/bs";
import { getEnquiries, updateEnquiryStatus, delistEnquiry, relistEnquiry } from "../../api/enquiryApi";
import StatusBadge from "../../components/StatusBadge";
import AuditTrailDrawer from "../../components/AuditTrailDrawer";

const PAGE_SIZE = 25;
const SORTABLE_KEYS = ["projectName", "customerName", "valueInINR", "status", "createdAt", "offerReference"];

export default function EnquiryList() {
    const navigate = useNavigate();
    const [allEnquiries, setAllEnquiries] = useState([]); // All data from backend
    const [displayEnquiries, setDisplayEnquiries] = useState([]); // Current page data
    const [sortedBy, setSortedBy] = useState("createdAt");
    const [sortOrder, setSortOrder] = useState("desc");
    const [filters, setFilters] = useState({
        projectName: "",
        customerName: "",
        status: "",
        consultantName: "",
        offerReference: "",
        includeDelisted: false
    });
    const [loading, setLoading] = useState(true);
    const [dropdownOpen, setDropdownOpen] = useState(null);
    const [showFilters, setShowFilters] = useState(false);
    const [stats, setStats] = useState({
        total: 0,
        new: 0,
        lost: 0,
        inProgress: 0,
        converted: 0,
        totalValue: 0
    });
    const [entity, setEntity] = useState({ name: "", id: null });
    const [showDrawer, setShowDrawer] = useState(false);
    const [currentPage, setCurrentPage] = useState(0);
    const [error, setError] = useState(null);

    // Calculate pagination data
    const totalItems = displayEnquiries.length;
    const totalPages = Math.ceil(totalItems / PAGE_SIZE);
    const startIndex = currentPage * PAGE_SIZE;
    const endIndex = Math.min(startIndex + PAGE_SIZE, totalItems);
    const currentPageData = displayEnquiries.slice(startIndex, endIndex);

    useEffect(() => {
        fetchEnquiries();
    }, [filters.includeDelisted]);

    // Apply sorting and filtering when dependencies change
    useEffect(() => {
        applySortingAndFiltering();
    }, [allEnquiries, sortedBy, sortOrder, filters]);

    const fetchEnquiries = async () => {
        try {
            setLoading(true);
            setError(null);
            console.log("Fetching all enquiries...");

            // Remove pagination and sorting parameters - backend now returns all data
            const response = await getEnquiries(filters.includeDelisted);
            
            console.log("API response received:", response);
            const responseData = response.data;
            
            if (responseData.content && Array.isArray(responseData.content)) {
                setAllEnquiries(responseData.content);
                // Stats will be calculated in applySortingAndFiltering
            } else {
                console.error("❌ Invalid data format received:", responseData);
                setAllEnquiries([]);
                setStats({
                    total: 0,
                    new: 0,
                    lost: 0,
                    inProgress: 0,
                    converted: 0,
                    totalValue: 0
                });
            }
        } catch (error) {
            console.error("❌ Error fetching enquiries:", error);
            console.error("Error details:", error.response?.data || error.message);
            setError("Failed to load enquiries. Please try again.");
            setAllEnquiries([]);
            setStats({
                total: 0,
                new: 0,
                lost: 0,
                inProgress: 0,
                converted: 0,
                totalValue: 0
            });
        } finally {
            setLoading(false);
        }
    };

    const applySortingAndFiltering = () => {
        let processedData = [...allEnquiries];

        // Apply filtering
        processedData = processedData.filter((enquiry) => {
            const projectMatch = !filters.projectName ||
                enquiry.projectName?.toLowerCase().includes(filters.projectName.toLowerCase());
            const customerMatch = !filters.customerName ||
                enquiry.customerName?.toLowerCase().includes(filters.customerName.toLowerCase());
            const statusMatch = !filters.status || enquiry.status === filters.status;
            const consultantMatch = !filters.consultantName ||
                enquiry.consultantName?.toLowerCase().includes(filters.consultantName.toLowerCase());
            const referenceMatch = !filters.offerReference ||
                enquiry.offerReference?.toLowerCase().includes(filters.offerReference.toLowerCase());
            const delistedMatch = filters.includeDelisted || !enquiry.delisted;

            return projectMatch && customerMatch && statusMatch && consultantMatch && referenceMatch && delistedMatch;
        });

        // Apply sorting
        processedData = sortDataClientSide(processedData, sortedBy, sortOrder);
        
        setDisplayEnquiries(processedData);
        setCurrentPage(0); // Reset to first page when filters/sorting change
        
        // Calculate stats from filtered data
        calculateStats(processedData);
    };

    // Client-side sorting function
    const sortDataClientSide = (data, sortBy, sortOrder) => {
        return [...data].sort((a, b) => {
            let aValue = a[sortBy];
            let bValue = b[sortBy];
            
            // Handle different data types
            if (sortBy === 'valueInINR') {
                aValue = aValue || 0;
                bValue = bValue || 0;
            } else if (sortBy === 'createdAt') {
                aValue = new Date(aValue).getTime();
                bValue = new Date(bValue).getTime();
            } else {
                aValue = String(aValue || '').toLowerCase();
                bValue = String(bValue || '').toLowerCase();
            }
            
            if (sortOrder === 'asc') {
                return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
            } else {
                return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
            }
        });
    };

    // Function to convert array of objects to CSV string
    const convertToCSV = (data) => {
        if (data.length === 0) return '';
        
        const headers = Object.keys(data[0]).join(',');
        const rows = data.map(obj => 
            Object.values(obj).map(value => {
                // Escape quotes and wrap in quotes if contains comma
                if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
                    return `"${value.replace(/"/g, '""')}"`;
                }
                return value;
            }).join(',')
        );
        
        return [headers, ...rows].join('\n');
    };

    // Function to download CSV file
    const downloadCSV = (csvContent, fileName) => {
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        
        link.setAttribute('href', url);
        link.setAttribute('download', fileName);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        setTimeout(() => URL.revokeObjectURL(url), 100);
    };

    const exportToExcel = () => {
        if (displayEnquiries.length === 0) {
            alert("No data to export");
            return;
        }

        const dataToExport = displayEnquiries.map(enquiry => ({
            'Offer Reference': enquiry.offerReference,
            'Project Name': enquiry.projectName,
            'Project Location': enquiry.projectLocation,
            'Project Type': enquiry.projectType,
            'Customer Name': enquiry.customerName,
            'Customer Code': enquiry.customerCode,
            'Contact Person': enquiry.concernPersonName,
            'Email': enquiry.concernPersonEmail,
            'Mobile': enquiry.concernPersonMobile,
            'Value (INR)': enquiry.valueInINR,
            'Status': enquiry.status,
            'Consultant': enquiry.consultantName,
            'Remarks': enquiry.remarks,
            'Created By': enquiry.createdByName || enquiry.createdByUserId,
            'Created At': formatDate(enquiry.createdAt),
            'Updated At': formatDate(enquiry.updatedAt),
            'Delisted': enquiry.delisted ? 'Yes' : 'No'
        }));

        const csvData = convertToCSV(dataToExport);
        const fileName = `enquiries_export_${new Date().toISOString().split('T')[0]}.csv`;
        
        downloadCSV(csvData, fileName);
    };

    const openAudit = (name, id) => {
        setEntity({ name, id });
        setShowDrawer(true);
    };

    const calculateStats = (enquiries) => {
        const activeEnquiries = enquiries.filter(e => !e.delisted);
        const statsData = {
            total: activeEnquiries.length,
            new: activeEnquiries.filter(e => e.status === "NEW").length,
            inProgress: activeEnquiries.filter(e => 
                e.status === "IN_PROGRESS" || 
                e.status === "QUOTATION_SENT" || 
                e.status === "FOLLOW_UP"
            ).length,
            converted: activeEnquiries.filter(e => e.status === "CONVERTED").length,
            lost: activeEnquiries.filter(e => e.status === "LOST").length,
            totalValue: activeEnquiries.reduce((sum, e) => sum + (e.valueInINR || 0), 0)
        };
        setStats(statsData);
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
        const { name, value, type, checked } = e.target;
        setFilters((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const clearFilters = () => {
        setFilters({
            projectName: "",
            customerName: "",
            status: "",
            consultantName: "",
            offerReference: "",
            includeDelisted: false
        });
    };

    const toggleDropdown = (id) => {
        setDropdownOpen(dropdownOpen === id ? null : id);
    };

    const handleStatusChange = async (enquiryId, newStatus) => {
        try {
            await updateEnquiryStatus(enquiryId, { status: newStatus });
            fetchEnquiries(); // Refresh all data
        } catch (error) {
            console.error("Error updating status:", error);
            alert("Failed to update status. Please try again.");
        }
    };

    const handleDelist = async (enquiryId, remarks = "") => {
        try {
            await delistEnquiry(enquiryId, remarks);
            fetchEnquiries(); // Refresh all data
            setDropdownOpen(null);
        } catch (error) {
            console.error("Error delisting enquiry:", error);
            alert("Failed to delist enquiry. Please try again.");
        }
    };

    const handleRelist = async (enquiryId, remarks = "") => {
        try {
            await relistEnquiry(enquiryId, remarks);
            fetchEnquiries(); // Refresh all data
            setDropdownOpen(null);
        } catch (error) {
            console.error("Error relisting enquiry:", error);
            alert("Failed to relist enquiry. Please try again.");
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount || 0);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const retryFetch = () => {
        fetchEnquiries();
    };

    const handlePageChange = (newPage) => {
        setCurrentPage(newPage);
    };

    // Handle double click on table row
    const handleRowDoubleClick = (enquiryId) => {
        navigate(`/app/enquiries/${enquiryId}`);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="px-6 pt-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Enquiry Management</h1>
                        <p className="text-gray-600 mt-1">Track and manage all customer enquiries</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={fetchEnquiries}
                            className="flex items-center bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-lg shadow-sm transition-colors"
                        >
                            <FiRefreshCw className="mr-2" size={16} />
                            Refresh
                        </button>
                        <button
                            onClick={exportToExcel}
                            disabled={displayEnquiries.length === 0}
                            className="flex items-center bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-4 py-2.5 rounded-lg shadow-sm transition-colors"
                        >
                            <FiDownload className="mr-2" size={16} />
                            Export CSV
                        </button>
                        <Link to="/app/enquiries/new">
                            <button className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg shadow-sm transition-colors">
                                <FiPlus className="mr-2" size={16} />
                                New Enquiry
                            </button>
                        </Link>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <FiXCircle className="h-5 w-5 text-red-400" />
                                </div>
                                <div className="ml-3">
                                    <h3 className="text-sm font-medium text-red-800">{error}</h3>
                                </div>
                            </div>
                            <button
                                onClick={retryFetch}
                                className="ml-3 inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-red-700 bg-red-100 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                            >
                                Retry
                            </button>
                        </div>
                    </div>
                )}

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-6 gap-4 mb-6">
                    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                        <div className="flex items-center">
                            <div className="p-2 rounded-lg bg-blue-50">
                                <FiFileText className="text-blue-600" size={20} />
                            </div>
                            <div className="ml-4">
                                <h3 className="text-sm font-medium text-gray-600">Total Enquiries</h3>
                                <p className="text-2xl font-semibold text-gray-900">{allEnquiries.filter(e => !e.delisted).length}</p>
                                {/* <p className="text-xs text-gray-500 mt-1">All records</p> */}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                        <div className="flex items-center">
                            <div className="p-2 rounded-lg bg-blue-50">
                                <FiClock className="text-blue-600" size={20} />
                            </div>
                            <div className="ml-4">
                                <h3 className="text-sm font-medium text-gray-600">New</h3>
                                <p className="text-2xl font-semibold text-blue-600">{stats.new}</p>
                                {/* <p className="text-xs text-gray-500 mt-1">Current view</p> */}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                        <div className="flex items-center">
                            <div className="p-2 rounded-lg bg-amber-50">
                                <FiClock className="text-amber-600" size={20} />
                            </div>
                            <div className="ml-4">
                                <h3 className="text-sm font-medium text-gray-600">Lost</h3>
                                <p className="text-2xl font-semibold text-amber-600">{stats.lost}</p>
                                {/* <p className="text-xs text-gray-500 mt-1">Current view</p> */}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                        <div className="flex items-center">
                            <div className="p-2 rounded-lg bg-purple-50">
                                <FiTrendingUp className="text-purple-600" size={20} />
                            </div>
                            <div className="ml-4">
                                <h3 className="text-sm font-medium text-gray-600">In Progress</h3>
                                <p className="text-2xl font-semibold text-purple-600">{stats.inProgress}</p>
                                {/* <p className="text-xs text-gray-500 mt-1">Current view</p> */}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                        <div className="flex items-center">
                            <div className="p-2 rounded-lg bg-green-50">
                                <FiCheckCircle className="text-green-600" size={20} />
                            </div>
                            <div className="ml-4">
                                <h3 className="text-sm font-medium text-gray-600">Converted</h3>
                                <p className="text-2xl font-semibold text-green-600">{stats.converted}</p>
                                {/* <p className="text-xs text-gray-500 mt-1">Current view</p> */}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                        <div className="flex items-center">
                            {/* <div className="p-2 rounded-lg bg-emerald-50">
                                <FiDollarSign className="text-emerald-600" size={20} />
                            </div> */}
                            <div className="ml-4">
                                <h3 className="text-sm font-medium text-gray-600">Total Value</h3>
                                <p className="text-2xl font-semibold text-emerald-600">{formatCurrency(stats.totalValue)}</p>
                                {/* <p className="text-xs text-gray-500 mt-1">Current view</p> */}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters Toggle */}
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold text-gray-800">Enquiry Records</h2>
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
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Reference Number</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <FiSearch className="text-gray-400" size={14} />
                                    </div>
                                    <input
                                        name="offerReference"
                                        value={filters.offerReference}
                                        onChange={handleFilterChange}
                                        placeholder="Search reference"
                                        className="pl-10 w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Project Name</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <FiSearch className="text-gray-400" size={14} />
                                    </div>
                                    <input
                                        name="projectName"
                                        value={filters.projectName}
                                        onChange={handleFilterChange}
                                        placeholder="Search projects"
                                        className="pl-10 w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <FiUser className="text-gray-400" size={14} />
                                    </div>
                                    <input
                                        name="customerName"
                                        value={filters.customerName}
                                        onChange={handleFilterChange}
                                        placeholder="Filter by customer"
                                        className="pl-10 w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Consultant</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <FiUser className="text-gray-400" size={14} />
                                    </div>
                                    <input
                                        name="consultantName"
                                        value={filters.consultantName}
                                        onChange={handleFilterChange}
                                        placeholder="Filter by consultant"
                                        className="pl-10 w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                <select
                                    name="status"
                                    value={filters.status}
                                    onChange={handleFilterChange}
                                    className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                >
                                    <option value="">All Status</option>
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

                        <div className="flex items-center mt-5">
                            <div className="flex items-center mr-4">
                                <input
                                    type="checkbox"
                                    id="includeDelisted"
                                    name="includeDelisted"
                                    checked={filters.includeDelisted}
                                    onChange={handleFilterChange}
                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                />
                                <label htmlFor="includeDelisted" className="ml-2 block text-sm text-gray-700">
                                    Include delisted enquiries
                                </label>
                            </div>
                            <button
                                onClick={clearFilters}
                                className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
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
                                        onClick={() => handleSort("offerReference")}
                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                                    >
                                        <div className="flex items-center">
                                            # Reference
                                            {renderArrow("offerReference")}
                                        </div>
                                    </th>
                                    <th
                                        onClick={() => handleSort("projectName")}
                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                                    >
                                        <div className="flex items-center">
                                            Project
                                            {renderArrow("projectName")}
                                        </div>
                                    </th>
                                    <th
                                        onClick={() => handleSort("customerName")}
                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                                    >
                                        <div className="flex items-center">
                                            Customer
                                            {renderArrow("customerName")}
                                        </div>
                                    </th>
                                    <th
                                        onClick={() => handleSort("valueInINR")}
                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                                    >
                                        <div className="flex items-center">
                                            Value
                                            {renderArrow("valueInINR")}
                                        </div>
                                    </th>
                                    <th
                                        onClick={() => handleSort("status")}
                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                                    >
                                        <div className="flex items-center">
                                            Status
                                            {renderArrow("status")}
                                        </div>
                                    </th>
                                    <th
                                        onClick={() => handleSort("createdAt")}
                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                                    >
                                        <div className="flex items-center">
                                            Created
                                            {renderArrow("createdAt")}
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
                                            <p className="mt-3 text-gray-600">Loading enquiries...</p>
                                        </td>
                                    </tr>
                                ) : error ? (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center">
                                                <div className="p-3 bg-red-100 rounded-full mb-4">
                                                    <FiXCircle className="h-8 w-8 text-red-400" />
                                                </div>
                                                <h3 className="text-lg font-medium text-gray-900 mb-1">Failed to load enquiries</h3>
                                                <p className="text-gray-500 max-w-md text-center mb-4">
                                                    {error}
                                                </p>
                                                <button
                                                    onClick={retryFetch}
                                                    className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                                                >
                                                    <FiRefreshCw className="-ml-1 mr-2 h-5 w-5" />
                                                    Try Again
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ) : currentPageData.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center">
                                                <div className="p-3 bg-gray-100 rounded-full mb-4">
                                                    <FiFileText className="h-8 w-8 text-gray-400" />
                                                </div>
                                                <h3 className="text-lg font-medium text-gray-900 mb-1">No enquiries found</h3>
                                                <p className="text-gray-500 max-w-md text-center">
                                                    {Object.values(filters).some(Boolean)
                                                        ? "Try adjusting your search or filter to find what you're looking for."
                                                        : "Get started by creating a new enquiry."}
                                                </p>
                                                {!Object.values(filters).some(Boolean) && (
                                                    <div className="mt-6">
                                                        <Link to="/app/enquiries/new">
                                                            <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">
                                                                <FiPlus className="-ml-1 mr-2 h-5 w-5" />
                                                                New Enquiry
                                                            </button>
                                                        </Link>
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    currentPageData.map((enquiry) => (
                                        <tr 
                                            key={enquiry.id} 
                                            className={`hover:bg-gray-50/80 transition-colors cursor-pointer ${enquiry.delisted ? 'bg-gray-100 opacity-75' : ''}`}
                                            onDoubleClick={() => handleRowDoubleClick(enquiry.id)}
                                        >
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {enquiry.offerReference}
                                                </div>
                                                {enquiry.delisted && (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-200 text-gray-800 mt-1">
                                                        Delisted
                                                    </span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center">
                                                    <div className={`flex-shrink-0 h-10 w-10 rounded-lg flex items-center justify-center text-white font-bold text-sm ${enquiry.delisted ? 'bg-gray-400' : 'bg-gradient-to-br from-blue-400 to-blue-600'}`}>
                                                        {enquiry.projectName?.charAt(0)?.toUpperCase() || 'P'}
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {enquiry.projectName}
                                                        </div>
                                                        <div className="text-sm text-gray-500">
                                                            {enquiry.projectLocation || 'No location'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {enquiry.customerName}
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    {enquiry.customerCode}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-semibold text-gray-900">
                                                    {formatCurrency(enquiry.valueInINR)}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <StatusBadge status={enquiry.status} />
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">
                                                    {formatDate(enquiry.createdAt)}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <div className="flex justify-end space-x-2">
                                                    <Link
                                                        to={`/app/enquiries/${enquiry.id}`}
                                                        className="inline-flex items-center px-3 py-1.5 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                                                    >
                                                        <FiEye className="mr-1" size={14} />
                                                        View
                                                    </Link>
                                                    <div className="relative inline-block text-left">
                                                        <button
                                                            onClick={() => toggleDropdown(enquiry.id)}
                                                            className="inline-flex justify-center w-9 h-9 rounded-lg items-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 focus:outline-none transition-colors"
                                                        >
                                                            <BsThreeDotsVertical />
                                                        </button>

                                                        {dropdownOpen === enquiry.id && (
                                                            <div className="origin-top-right absolute right-0 mt-1 w-48 rounded-lg shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-10 border border-gray-200 animate-fade-in">
                                                                <div className="py-1" role="menu" aria-orientation="vertical">
                                                                    <Link
                                                                        to={`/app/enquiries/edit/${enquiry.id}`}
                                                                        className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                                                        role="menuitem"
                                                                        onClick={() => setDropdownOpen(null)}
                                                                    >
                                                                        <FiEdit className="mr-3" size={16} />
                                                                        Edit Enquiry
                                                                    </Link>
                                                                    {!enquiry.delisted && (
                                                                        <>
                                                                            <button
                                                                                onClick={() => {
                                                                                    handleStatusChange(enquiry.id, "CONVERTED");
                                                                                    setDropdownOpen(null);
                                                                                }}
                                                                                className="flex items-center px-4 py-2 text-sm text-green-700 hover:bg-green-50 w-full text-left transition-colors"
                                                                                role="menuitem"
                                                                            >
                                                                                <FiCheckCircle className="mr-3" size={16} />
                                                                                Mark as Converted
                                                                            </button>
                                                                            <button
                                                                                onClick={() => {
                                                                                    handleStatusChange(enquiry.id, "LOST");
                                                                                    setDropdownOpen(null);
                                                                                }}
                                                                                className="flex items-center px-4 py-2 text-sm text-red-700 hover:bg-red-50 w-full text-left transition-colors"
                                                                                role="menuitem"
                                                                            >
                                                                                <FiXCircle className="mr-3" size={16} />
                                                                                Mark as Lost
                                                                            </button>
                                                                            <button
                                                                                onClick={() => {
                                                                                    handleDelist(enquiry.id);
                                                                                    setDropdownOpen(null);
                                                                                }}
                                                                                className="flex items-center px-4 py-2 text-sm text-red-700 hover:bg-red-50 w-full text-left transition-colors"
                                                                                role="menuitem"
                                                                            >
                                                                                <FiTrash2 className="mr-3" size={16} />
                                                                                Delist Enquiry
                                                                            </button>
                                                                        </>
                                                                    )}
                                                                    {enquiry.delisted && (
                                                                        <button
                                                                            onClick={() => {
                                                                                handleRelist(enquiry.id);
                                                                                setDropdownOpen(null);
                                                                            }}
                                                                            className="flex items-center px-4 py-2 text-sm text-green-700 hover:bg-green-50 w-full text-left transition-colors"
                                                                            role="menuitem"
                                                                        >
                                                                            <FiRotateCw className="mr-3" size={16} />
                                                                            Relist Enquiry
                                                                        </button>
                                                                    )}
                                                                    <button
                                                                        onClick={() => {
                                                                            openAudit("Enquiry", enquiry.id);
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
                                    onClick={() => handlePageChange(currentPage - 1)}
                                    disabled={currentPage === 0}
                                    className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 transition-colors"
                                >
                                    Previous
                                </button>
                                <button
                                    onClick={() => handlePageChange(currentPage + 1)}
                                    disabled={currentPage === totalPages - 1}
                                    className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 transition-colors"
                                >
                                    Next
                                </button>
                            </div>
                            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                <div>
                                    <p className="text-sm text-gray-700">
                                        Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
                                        <span className="font-medium">{endIndex}</span> of{' '}
                                        <span className="font-medium">{displayEnquiries.length}</span> results
                                    </p>
                                </div>
                                <div>
                                    <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                                        <button
                                            onClick={() => handlePageChange(0)}
                                            disabled={currentPage === 0}
                                            className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 transition-colors"
                                        >
                                            <span className="sr-only">First</span>
                                            <FiChevronLeft className="h-5 w-5" />
                                            <FiChevronLeft className="h-5 w-5 -ml-2" />
                                        </button>
                                        <button
                                            onClick={() => handlePageChange(currentPage - 1)}
                                            disabled={currentPage === 0}
                                            className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 transition-colors"
                                        >
                                            <span className="sr-only">Previous</span>
                                            <FiChevronLeft className="h-5 w-5" />
                                        </button>
                                        <div className="flex items-center px-4">
                                            <span className="text-sm text-gray-700">
                                                Page <span className="font-medium">{currentPage + 1}</span> of <span className="font-medium">{totalPages}</span>
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => handlePageChange(currentPage + 1)}
                                            disabled={currentPage === totalPages - 1}
                                            className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 transition-colors"
                                        >
                                            <span className="sr-only">Next</span>
                                            <FiChevronRight className="h-5 w-5" />
                                        </button>
                                        <button
                                            onClick={() => handlePageChange(totalPages - 1)}
                                            disabled={currentPage === totalPages - 1}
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
                    entityName={entity.name}
                    entityId={entity.id}
                    onClose={() => setShowDrawer(false)}
                />
            )}

            {/* Add custom animation styles */}
            <style>{`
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