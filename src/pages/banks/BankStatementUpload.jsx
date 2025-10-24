import { useState, useRef, useEffect } from "react";
import { 
  FaUpload, 
  FaFileCsv, 
  FaFilePdf, 
  FaFileExcel, 
  FaTrash, 
  FaCheckCircle, 
  FaTimesCircle, 
  FaCloudUploadAlt,
  FaSpinner,
  FaInfoCircle
} from "react-icons/fa";
import { getBanks, uploadBankStatement } from "../../api/bankApi";

const BankStatementUpload = ({ onUploadSuccess }) => {
  const [files, setFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadStatus, setUploadStatus] = useState({});
  const [selectedBank, setSelectedBank] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [banks, setBanks] = useState([]);
  const [loadingBanks, setLoadingBanks] = useState(true);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchBanks();
  }, []);

  const fetchBanks = async () => {
    try {
      setLoadingBanks(true);
      setError(null);
      const response = await getBanks();
      setBanks(response.data);
    } catch (error) {
      console.error("Error fetching banks:", error);
      setError("Failed to load banks. Please try again.");
    } finally {
      setLoadingBanks(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    handleFiles(droppedFiles);
  };

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    handleFiles(selectedFiles);
  };

  const handleFiles = (newFiles) => {
    const validFiles = newFiles.filter(file => 
      file.type === "application/pdf" || 
      file.type === "text/csv" || 
      file.type === "application/vnd.ms-excel" ||
      file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      file.name.endsWith('.csv') ||
      file.name.endsWith('.pdf') ||
      file.name.endsWith('.xls') ||
      file.name.endsWith('.xlsx')
    );

    const fileObjects = validFiles.map(file => ({
      file,
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      type: file.type,
      size: file.size,
      status: 'pending'
    }));

    setFiles(prevFiles => [...prevFiles, ...fileObjects]);
  };

  const removeFile = (id) => {
    setFiles(prevFiles => prevFiles.filter(file => file.id !== id));
  };

  const getFileIcon = (type) => {
    if (type === 'application/pdf') return <FaFilePdf className="text-red-500 text-lg" />;
    if (type === 'text/csv') return <FaFileCsv className="text-green-500 text-lg" />;
    if (type.includes('excel') || type.includes('spreadsheet')) return <FaFileExcel className="text-green-600 text-lg" />;
    return <FaFilePdf className="text-gray-500 text-lg" />;
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleUpload = async () => {
    if (!selectedBank) {
      alert("Please select a bank first");
      return;
    }

    if (files.length === 0) {
      alert("Please select at least one file to upload");
      return;
    }

    setIsUploading(true);
    
    for (const fileObj of files) {
      if (fileObj.status === 'success') continue;

      try {
        setUploadStatus(prev => ({ ...prev, [fileObj.id]: 'uploading' }));
        
        const response = await uploadBankStatement(
          fileObj.file, 
          selectedBank, 
          fromDate, 
          toDate
        );

        setUploadStatus(prev => ({ ...prev, [fileObj.id]: 'success' }));
        
        setFiles(prev => prev.map(f => 
          f.id === fileObj.id ? { ...f, status: 'success' } : f
        ));

        if (onUploadSuccess) {
          onUploadSuccess(response.data);
        }

      } catch (error) {
        console.error("Upload failed:", error);
        setUploadStatus(prev => ({ ...prev, [fileObj.id]: 'error' }));
        
        setFiles(prev => prev.map(f => 
          f.id === fileObj.id ? { 
            ...f, 
            status: 'error', 
            error: error.response?.data?.message || 'Upload failed' 
          } : f
        ));
      }
    }
    
    setIsUploading(false);
  };

  const getStatusIcon = (status, error) => {
    switch (status) {
      case 'uploading':
        return <FaSpinner className="animate-spin text-blue-500" />;
      case 'success':
        return <FaCheckCircle className="text-green-500" />;
      case 'error':
        return (
          <div className="flex items-center text-red-500">
            <FaTimesCircle />
            {error && (
              <div className="ml-1 tooltip" data-tip={error}>
                <FaInfoCircle className="text-xs" />
              </div>
            )}
          </div>
        );
      default:
        return null;
    }
  };

  const retryFetchBanks = () => {
    fetchBanks();
  };

  if (loadingBanks) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        <span className="ml-3 text-gray-600">Loading banks...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-700">{error}</p>
          <button
            onClick={retryFetchBanks}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6 dark:bg-gray-800">
      <h2 className="text-xl font-semibold mb-6 text-gray-800 dark:text-white">Upload Bank Statement</h2>
      
      {/* Bank Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
          Select Bank
        </label>
        <select
          value={selectedBank}
          onChange={(e) => setSelectedBank(e.target.value)}
          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          required
        >
          <option value="">Choose a bank</option>
          {banks.map(bank => (
            <option key={bank.id} value={bank.id}>
              {bank.bankName} - {bank.accountNumber}
            </option>
          ))}
        </select>
      </div>

      {/* Date Range */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            From Date
          </label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
            To Date
          </label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />
        </div>
      </div>

      {/* Upload Area */}
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center mb-6 transition-colors ${
          isDragging 
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          className="hidden"
          multiple
          accept=".pdf,.csv,.xls,.xlsx"
        />
        
        <FaCloudUploadAlt className="mx-auto text-4xl text-gray-400 mb-4" />
        <p className="text-gray-600 dark:text-gray-400 mb-2">
          Drag & drop files here or click to browse
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-500">
          Supported formats: CSV, Excel (XLS, XLSX)
        </p>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-medium mb-3 text-gray-700 dark:text-gray-300">Selected Files</h3>
          <div className="space-y-3">
            {files.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg dark:bg-gray-700"
              >
                <div className="flex items-center space-x-3">
                  <div className="text-lg">
                    {getFileIcon(file.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 dark:text-white truncate">
                      {file.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatFileSize(file.size)}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  {getStatusIcon(file.status, file.error)}
                  <button
                    onClick={() => removeFile(file.id)}
                    className="text-red-500 hover:text-red-700 transition-colors p-1"
                    disabled={uploadStatus[file.id] === 'uploading'}
                    title="Remove file"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Upload Button */}
      <div className="flex justify-end">
        <button
          onClick={handleUpload}
          disabled={isUploading || files.length === 0 || !selectedBank}
          className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isUploading ? (
            <>
              <FaSpinner className="animate-spin" />
              <span>Uploading...</span>
            </>
          ) : (
            <>
              <FaUpload />
              <span>Upload Statements</span>
            </>
          )}
        </button>
      </div>

      {/* Instructions */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg dark:bg-blue-900/20">
        <h4 className="font-medium text-blue-800 dark:text-blue-300 mb-2">Upload Instructions:</h4>
        <ul className="text-sm text-blue-700 dark:text-blue-400 space-y-1">
          <li>• Ensure statements are from the selected bank account</li>
          <li>• Date range should match the statement period</li>
          <li>• Supported formats: PDF, CSV, Excel files</li>
          <li>• Files are processed automatically for transaction extraction</li>
        </ul>
      </div>
    </div>
  );
};

export default BankStatementUpload;