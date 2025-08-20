import { useEffect, useState } from "react";
import axios from "axios";
import { useRouter } from "next/router";
import { 
  FiUsers, 
  FiTrash2, 
  FiShield, 
  FiUser, 
  FiMail, 
  FiArrowLeft, 
  FiAlertTriangle, 
  FiRefreshCw,
  FiX,
  FiPlus,
  FiSearch
} from "react-icons/fi";

export default function ManageAdmins() {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [adminToDelete, setAdminToDelete] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const router = useRouter();

  useEffect(() => {
    fetchAdmins();
  }, []);

  // Clear success message after 3 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage("");
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  const fetchAdmins = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/manage");
      const data = await res.json();
      if (data.success) {
        setAdmins(data.data);
        setError(null);
      } else {
        throw new Error(data.message || "Failed to load admins");
      }
    } catch (err) {
      console.error("Error fetching admins:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (admin) => {
    if (admin.role === "superadmin") {
      setError("Cannot delete a Super Admin directly. Change their role first.");
      setTimeout(() => setError(""), 5000);
      return;
    }
    setAdminToDelete(admin);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!adminToDelete) return;
    
    setDeleteLoading(adminToDelete._id);
    try {
      await axios.delete(`/api/admin/manage?id=${adminToDelete._id}`);
      setAdmins(admins.filter(admin => admin._id !== adminToDelete._id));
      setShowDeleteModal(false);
      setAdminToDelete(null);
      setError(null);
      setSuccessMessage(`Admin "${adminToDelete.name || adminToDelete.email}" has been successfully removed.`);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 403) {
          setError("Cannot delete a Super Admin directly. Change their role first.");
        } else {
          setError(`Error ${err.response?.status}: ${err.response?.data?.message || "Unexpected error"}`);
        }
      } else {
        setError("Unexpected error occurred: " + err.message);
      }
      console.error("Delete error:", err);
    } finally {
      setDeleteLoading(null);
    }
  };

  const handleRetry = () => {
    setError(null);
    fetchAdmins();
  };

  const getRoleIcon = (role) => {
    return role === "superadmin" 
      ? <FiShield className="w-5 h-5 text-yellow-600" /> 
      : <FiUser className="w-5 h-5 text-blue-600" />;
  };

  const getRoleBadge = (role) => {
    const baseClasses = "inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider shadow-sm";
    const variants = {
      superadmin: "bg-gradient-to-r from-yellow-100 to-amber-100 text-yellow-800 border border-yellow-300",
      admin: "bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 border border-blue-300"
    };
    return `${baseClasses} ${variants[role] || variants.admin}`;
  };

  // Filter admins based on search
  const filteredAdmins = admins.filter(admin =>
    admin.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    admin.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    admin.role?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/admin/dashboard')}
                className="inline-flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors rounded-lg hover:bg-white hover:shadow-sm"
              >
                <FiArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </button>
              <div className="h-6 w-px bg-gray-300"></div>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FiUsers className="w-6 h-6 text-blue-600" />
                </div>
                <h1 className="text-3xl font-bold text-gray-900">Admin Management</h1>
              </div>
            </div>
            
            <button
              onClick={() => router.push('/admin/signup')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
            >
              <FiPlus className="w-4 h-4" />
              Add New Admin
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative max-w-md">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search admins by name, email, or role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
            />
          </div>
        </div>

        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 p-4 bg-green-100 border border-green-200 rounded-lg shadow-sm">
            <div className="flex items-center gap-2 text-green-800">
              <div className="w-5 h-5 bg-green-200 rounded-full flex items-center justify-center">
                <div className="w-2 h-2 bg-green-600 rounded-full"></div>
              </div>
              {successMessage}
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-200 rounded-lg shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-red-800">
                <FiAlertTriangle className="w-5 h-5" />
                {error}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleRetry}
                  className="text-red-600 hover:text-red-800 transition-colors"
                >
                  <FiRefreshCw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setError("")}
                  className="text-red-600 hover:text-red-800 transition-colors"
                >
                  <FiX className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="text-gray-600 font-medium">Loading administrators...</p>
            </div>
          </div>
        ) : filteredAdmins.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
            <div className="text-center">
              <div className="p-4 bg-gray-100 rounded-lg inline-block mb-4">
                <FiUsers className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {searchTerm ? "No matching administrators found" : "No administrators found"}
              </h3>
              <p className="text-gray-600 mb-6">
                {searchTerm 
                  ? "Try adjusting your search criteria or clearing the search to see all administrators."
                  : "Get started by adding your first administrator to the system."
                }
              </p>
              {searchTerm ? (
                <button
                  onClick={() => setSearchTerm("")}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Clear Search
                </button>
              ) : (
                <button
                  onClick={() => router.push('/admin/signup')}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                >
                  Add First Administrator
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <FiUsers className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Admins</p>
                    <p className="text-2xl font-bold text-gray-900">{admins.length}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <FiShield className="w-6 h-6 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Super Admins</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {admins.filter(admin => admin.role === "superadmin").length}
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <FiUser className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Regular Admins</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {admins.filter(admin => admin.role === "admin").length}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Admin List */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                <h2 className="text-lg font-semibold text-gray-900">
                  Administrators 
                  {searchTerm && (
                    <span className="text-sm font-normal text-gray-600 ml-2">
                      ({filteredAdmins.length} of {admins.length} shown)
                    </span>
                  )}
                </h2>
              </div>
              
              <div className="divide-y divide-gray-200">
                {filteredAdmins.map((admin) => (
                  <div key={admin._id} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                          {(admin.name || admin.email).charAt(0).toUpperCase()}
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="text-lg font-semibold text-gray-900">
                              {admin.name || "Unnamed Admin"}
                            </h3>
                            <span className={getRoleBadge(admin.role)}>
                              {getRoleIcon(admin.role)}
                              {admin.role}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-2 text-gray-600">
                            <FiMail className="w-4 h-4" />
                            <span>{admin.email}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleDeleteClick(admin)}
                          disabled={deleteLoading === admin._id}
                          className="inline-flex items-center gap-2 px-4 py-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {deleteLoading === admin._id ? (
                            <div className="animate-spin w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full"></div>
                          ) : (
                            <FiTrash2 className="w-4 h-4" />
                          )}
                          {deleteLoading === admin._id ? "Removing..." : "Remove"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && adminToDelete && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-xl p-6 max-w-md w-full mx-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-red-100 rounded-lg">
                  <FiAlertTriangle className="w-6 h-6 text-red-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Confirm Removal</h3>
              </div>
              
              <p className="text-gray-600 mb-6">
                Are you sure you want to remove <strong>{adminToDelete.name || adminToDelete.email}</strong> from the administrators? This action cannot be undone.
              </p>
              
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => {
                    setShowDeleteModal(false);
                    setAdminToDelete(null);
                  }}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                  disabled={deleteLoading}
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  disabled={deleteLoading}
                  className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {deleteLoading ? (
                    <>
                      <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                      Removing...
                    </>
                  ) : (
                    <>
                      <FiTrash2 className="w-4 h-4" />
                      Remove Admin
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
