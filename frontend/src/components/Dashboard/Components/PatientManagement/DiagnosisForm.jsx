/* eslint-disable react/prop-types */
import { debounce } from "lodash";
import { useCallback,useEffect, useState } from "react";
import { toast } from "react-hot-toast";
import {
  FaCheckCircle,
  FaExclamationTriangle,
  FaListUl,
  FaNotesMedical,
  FaPlus,
  FaPrescriptionBottleAlt,
  FaSearch,
  FaStethoscope,
  FaTimes,
  FaTrashAlt,
} from "react-icons/fa";

import { BASE_URL } from "../../../../config";

const DiagnosisForm = ({ visitId, onDiagnosisAdded }) => {
  const [formData, setFormData] = useState({
    visitId: visitId || "",
    symptoms: "",
    diagnosis: "",
    prescription: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  
  // Inventory search state
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);

  // Debounce search term changes to reduce API calls
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedSearch = useCallback(
    debounce((term) => {
      setDebouncedSearchTerm(term);
      setIsSearching(false);
    }, 500),
    []
  );

  // Handle search input changes
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setIsSearching(true);
    debouncedSearch(value);
    setShowResults(true);
  };

  // Fetch inventory items based on search term
  useEffect(() => {
    const fetchInventoryItems = async () => {
      if (!debouncedSearchTerm.trim()) {
        setSearchResults([]);
        return;
      }

      try {
        const query = new URLSearchParams({
          search: debouncedSearchTerm,         
        }).toString();

        const response = await fetch(`${BASE_URL}/inventory?${query}`, {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch inventory items");
        }

        const data = await response.json();
        setSearchResults(data.data || []);
      } catch (error) {
        console.error("Error searching inventory:", error);
        setSearchResults([]);
      }
    };

    fetchInventoryItems();
  }, [debouncedSearchTerm]);

  // Add item to prescription
  const addItemToPrescription = (item) => {
    // Check if item is already selected
    if (!selectedItems.some((i) => i._id === item._id)) {
      const newItem = { ...item, quantity: 1, instructions: "" };
      setSelectedItems([...selectedItems, newItem]);
    }
    
    // Clear search
    setSearchTerm("");
    setSearchResults([]);
    setShowResults(false);
  };

  // Remove item from prescription
  const removeItem = (itemId) => {
    setSelectedItems(selectedItems.filter((item) => item._id !== itemId));
  };

  // Update item quantity
  const updateItemQuantity = (itemId, quantity) => {
    setSelectedItems(
      selectedItems.map((item) =>
        item._id === itemId ? { ...item, quantity: Math.max(1, quantity) } : item
      )
    );
  };

  // Update item instructions
  const updateItemInstructions = (itemId, instructions) => {
    setSelectedItems(
      selectedItems.map((item) =>
        item._id === itemId ? { ...item, instructions } : item
      )
    );
  };

  // Format prescription text for API submission
  useEffect(() => {
    if (selectedItems.length > 0) {
      const prescriptionText = selectedItems
        .map(
          (item) =>
            `${item.name} (${item.quantity} ${item.quantity > 1 ? "units" : "unit"})${
              item.instructions ? ` - ${item.instructions}` : ""
            }`
        )
        .join("\n");
      
      setFormData((prev) => ({ ...prev, prescription: prescriptionText }));
    } else {
      setFormData((prev) => ({ ...prev, prescription: "" }));
    }
  }, [selectedItems]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(`${BASE_URL}/patients/diagnosis`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to add diagnosis");
      }

      toast.success(result.message || "Diagnosis added successfully!");
      setFormData({
        visitId: visitId || "",
        symptoms: "",
        diagnosis: "",
        prescription: "",
        notes: "",
      });
      setSelectedItems([]);
      onDiagnosisAdded();
    } catch (error) {
      toast.error(error.message || "Error adding diagnosis");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const setFieldToNA = (fieldName) => {
    setFormData({ ...formData, [fieldName]: "N/A" });
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl overflow-hidden w-full max-w-3xl sm:max-w-3xl md:max-w-5xl mx-auto relative max-h-[90vh] overflow-y-auto">
      {/* Close Button */}
      <button
        onClick={onDiagnosisAdded}
        className="absolute top-3 right-3 sm:top-4 sm:right-4 text-gray-600 hover:text-gray-800 transition-colors"
      >
        <FaTimes className="w-5 h-5 sm:w-6 sm:h-6" />
      </button>

      <div className="flex flex-col md:flex-row">
        {/* Header Section */}
        <div className="bg-gradient-to-r from-primaryColor to-primaryColor/80 md:w-1/3 p-4 sm:p-6 text-white">
          <div className="flex justify-center mb-3 sm:mb-4">
            <div className="bg-white/20 backdrop-blur-sm rounded-full p-2 sm:p-3 shadow-md">
              <FaNotesMedical className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
            </div>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-center mb-2 sm:mb-3">
            Patient Diagnosis
          </h2>

          <p className="text-center text-white/90 mb-4 sm:mb-6 text-xs sm:text-sm">
            Record the patient&apos;s visit details
          </p>

          <div className="space-y-2 sm:space-y-3 bg-white/10 p-2 sm:p-3 rounded-xl backdrop-blur-sm">
            <h3 className="font-semibold text-sm sm:text-base border-b border-white/20 pb-1 mb-2">
              Guidelines
            </h3>
            <div className="flex items-start text-white/90 space-x-2">
              <FaCheckCircle className="mt-0.5 flex-shrink-0 text-white w-3 h-3 sm:w-4 sm:h-4" />
              <span className="text-xs">Fields with * are required</span>
            </div>
            <div className="flex items-start text-white/90 space-x-2">
              <FaCheckCircle className="mt-0.5 flex-shrink-0 text-white w-3 h-3 sm:w-4 sm:h-4" />
              <span className="text-xs">Use N/A if not applicable</span>
            </div>
            <div className="flex items-start text-white/90 space-x-2">
              <FaExclamationTriangle className="mt-0.5 flex-shrink-0 text-yellow-300 w-3 h-3 sm:w-4 sm:h-4" />
              <span className="text-xs">Search inventory for prescriptions</span>
            </div>
          </div>
        </div>

        {/* Form Section */}
        <div className="md:w-2/3 p-4 sm:p-6 bg-gray-50">
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Symptoms */}
            <div className="bg-white p-3 sm:p-4 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center">
                  <div className="bg-primaryColor/10 p-1 sm:p-1.5 rounded-lg mr-2">
                    <FaListUl className="text-primaryColor text-sm sm:text-base" />
                  </div>
                  <label className="font-medium text-gray-800 text-xs sm:text-sm">
                    Symptoms 
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => setFieldToNA("symptoms")}
                  className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full transition-colors"
                >
                  N/A
                </button>
              </div>
              <textarea
                name="symptoms"
                placeholder="Describe symptoms"
                value={formData.symptoms}
                onChange={handleInputChange}                
                className="block w-full p-2 sm:p-3 border border-gray-200 rounded-xl focus:ring-primaryColor focus:border-primaryColor transition-colors text-gray-700 placeholder:text-gray-400 resize-y h-20 sm:h-24 bg-gray-50/50 text-xs sm:text-sm"
              />
            </div>

            {/* Diagnosis */}
            <div className="bg-white p-3 sm:p-4 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center">
                  <div className="bg-primaryColor/10 p-1 sm:p-1.5 rounded-lg mr-2">
                    <FaStethoscope className="text-primaryColor text-sm sm:text-base" />
                  </div>
                  <label className="font-medium text-gray-800 text-xs sm:text-sm">
                    Diagnosis <span className="text-red-500">*</span>
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => setFieldToNA("diagnosis")}
                  className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full transition-colors"
                >
                  N/A
                </button>
              </div>
              <textarea
                name="diagnosis"
                placeholder="Enter diagnosis"
                value={formData.diagnosis}
                onChange={handleInputChange}
                required
                className="block w-full p-2 sm:p-3 border border-gray-200 rounded-xl focus:ring-primaryColor focus:border-primaryColor transition-colors text-gray-700 placeholder:text-gray-400 resize-y h-20 sm:h-24 bg-gray-50/50 text-xs sm:text-sm"
              />
            </div>

            {/* Prescription */}
            <div className="bg-white p-3 sm:p-4 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center">
                  <div className="bg-primaryColor/10 p-1 sm:p-1.5 rounded-lg mr-2">
                    <FaPrescriptionBottleAlt className="text-primaryColor text-sm sm:text-base" />
                  </div>
                  <label className="font-medium text-gray-800 text-xs sm:text-sm">
                    Prescription <span className="text-red-500">*</span>
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => setFieldToNA("prescription")}
                  className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full transition-colors"
                >
                  N/A
                </button>
              </div>
              
              {/* Inventory Search */}
              <div className="relative mb-2 ">
                <input
                  type="text"
                  placeholder="Search inventory items..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  onFocus={() => searchTerm && setShowResults(true)}
                  className="block w-full p-2 sm:p-3 pl-9 border border-gray-200 rounded-xl focus:ring-primaryColor focus:border-primaryColor transition-colors text-gray-700 placeholder:text-gray-400 bg-gray-50/50 text-xs sm:text-sm"
                />
                <div className="absolute right-4 top-2.5 text-gray-400">
                  {isSearching ? (
                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <FaSearch className="h-4 w-4" />
                  )}
                </div>
              </div>
              
              {/* Search Results */}
              {showResults && searchResults.length > 0 && (
                <div className="bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden mb-3">
                  <ul className="divide-y divide-gray-100">
                    {searchResults.map((item) => (
                      <li
                        key={item._id}
                        className="p-2 sm:p-3 hover:bg-gray-50 cursor-pointer flex justify-between items-center"
                        onClick={() => addItemToPrescription(item)}
                      >
                        <div>
                          <p className="font-medium text-gray-800 text-xs sm:text-sm">{item.name}</p>
                          <div className="flex gap-2 mt-1">
                            <span className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                              {item.type}
                            </span>
                            <span className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                              Stock: {item.stock}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="text-primaryColor hover:text-primaryColor/80 rounded-full p-1 transition-colors"
                        >
                          <FaPlus className="w-3 h-3 sm:w-4 sm:h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              {/* Selected Items */}
              {selectedItems.length > 0 ? (
                <div className="space-y-2 mb-3">
                  {selectedItems.map((item) => (
                    <div
                      key={item._id}
                      className="bg-gray-50 border border-gray-200 rounded-xl p-2 sm:p-3"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium text-gray-800 text-xs sm:text-sm">{item.name}</h4>
                            <button
                              type="button"
                              onClick={() => removeItem(item._id)}
                              className="text-red-500 hover:text-red-700 transition-colors"
                            >
                              <FaTrashAlt className="w-3 h-3 sm:w-4 sm:h-4" />
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-2 mt-1">
                            <span className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                              {item.type}
                            </span>
                            <span className="text-xs text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">
                              Available: {item.stock}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="mt-2 grid grid-cols-4 gap-2">
                        <div className="col-span-1">
                          <label className="block text-xs text-gray-600 mb-1">Quantity</label>
                          <input
                            type="number"
                            min="1"
                            max={item.stock}
                            value={item.quantity}
                            onChange={(e) => updateItemQuantity(item._id, parseInt(e.target.value) || 1)}
                            className="w-full text-xs p-1.5 border border-gray-200 rounded-lg bg-white"
                          />
                        </div>
                        <div className="col-span-3">
                          <label className="block text-xs text-gray-600 mb-1">Instructions</label>
                          <input
                            type="text"
                            placeholder="e.g. Take twice daily after meals"
                            value={item.instructions}
                            onChange={(e) => updateItemInstructions(item._id, e.target.value)}
                            className="w-full text-xs p-1.5 border border-gray-200 rounded-lg bg-white"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-500 text-xs sm:text-sm bg-gray-50 rounded-xl p-4 mb-3">
                  Search and select items from inventory for prescription
                </div>
              )}
              
              {/* Hidden textarea for form submission */}
              <input 
                type="hidden" 
                name="prescription" 
                value={formData.prescription} 
                required
              />
            </div>

            {/* Notes */}
            <div className="bg-white p-3 sm:p-4 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center">
                  <div className="bg-primaryColor/10 p-1 sm:p-1.5 rounded-lg mr-2">
                    <FaCheckCircle className="text-primaryColor text-sm sm:text-base" />
                  </div>
                  <label className="font-medium text-gray-800 text-xs sm:text-sm">Notes</label>
                </div>
                <button
                  type="button"
                  onClick={() => setFieldToNA("notes")}
                  className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full transition-colors"
                >
                  N/A
                </button>
              </div>
              <textarea
                name="notes"
                placeholder="Additional notes"
                value={formData.notes}
                onChange={handleInputChange}
                className="block w-full p-2 sm:p-3 border border-gray-200 rounded-xl focus:ring-primaryColor focus:border-primaryColor transition-colors text-gray-700 placeholder:text-gray-400 resize-y h-20 sm:h-24 bg-gray-50/50 text-xs sm:text-sm"
              />
            </div>

            {/* Submit Button */}
            <div className="mt-4 sm:mt-6">
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center py-2 sm:py-3 px-4 sm:px-5 rounded-xl shadow-md text-white bg-primaryColor hover:bg-primaryColor/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primaryColor transition-all transform hover:translate-y-px disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 font-medium text-sm sm:text-base"
              >
                {loading ? (
                  <span className="flex items-center">
                    <svg
                      className="animate-spin -ml-1 mr-2 h-3 w-3 sm:h-4 sm:w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Processing...
                  </span>
                ) : (
                  <span className="flex items-center">
                    <FaCheckCircle className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                    Save Diagnosis
                  </span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DiagnosisForm;