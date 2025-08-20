/* eslint-disable react/prop-types */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { FaArrowLeft, FaArrowRight, FaCheck, FaTimes, FaPlus } from 'react-icons/fa';

import BatchForm from '../../../../components/Dashboard/Components/ProductManagement/BatchForm';
import ProductForm from '../../../../components/Dashboard/Components/ProductManagement/ProductForm';
import PurchaseForm from '../../../../components/Dashboard/Components/ProductManagement/PurchaseForm';
import { Button } from '../../../../components/UI/Button';

const AddItem = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    productId: null,
    batchId: null,
    productDetails: null,
    batchDetails: null,
  });
  const navigate = useNavigate();

  const steps = [
    { title: 'Select Product', component: ProductForm },
    { title: 'Add Batch', component: BatchForm },
    { title: 'Create Purchase', component: PurchaseForm },
  ];

  const handleNext = (data) => {
    setFormData((prev) => ({ ...prev, ...data }));
    setStep((prev) => Math.min(prev + 1, steps.length));
  };

  const handleBack = () => {
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleComplete = () => {
    toast.success('Item added successfully');
    navigate('/inventory');
  };

  const handleCancel = () => {
    toast.info('Item addition cancelled');
    navigate('/inventory');
  };

  const CurrentStepComponent = steps[step - 1].component;

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 sm:p-6">
      <div className="bg-white rounded-2xl shadow-xl max-w-6xl w-full">
        {/* Page Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 rounded-t-2xl">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-white flex items-center">
              <FaPlus className="w-6 h-6 mr-3" />
              Add New Inventory Item
            </h2>
            <Button
              title="Cancel"
              variant="ghost"
              onClick={handleCancel}
              icon={<FaTimes />}
              iconSize={16}
              className="text-white hover:bg-white/20 rounded-full p-2"
              aria-label="Cancel and return to inventory"
            />
          </div>
        </div>

        {/* Product Details */}
        {formData.productDetails && (
          <div className="p-6 bg-white border-b border-gray-200 animate-fade-in">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Selected Product</h3>
            <div className="bg-gray-50 p-4 rounded-lg shadow-sm">
              <p className="text-sm text-gray-700">
                <span className="font-medium">Name:</span> {formData.productDetails.name}
              </p>
              <p className="text-sm text-gray-700">
                <span className="font-medium">SKU:</span> {formData.productDetails.sku}
              </p>
              <p className="text-sm text-gray-700">
                <span className="font-medium">Type:</span>{' '}
                {formData.productDetails.productType.charAt(0).toUpperCase() +
                  formData.productDetails.productType.slice(1)}
              </p>
              {formData.productDetails.genericName && (
                <p className="text-sm text-gray-700">
                  <span className="font-medium">Generic Name:</span>{' '}
                  {formData.productDetails.genericName}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Stepper */}
        <div className="p-6 bg-gray-50 border-b border-gray-200">
          <div className="flex justify-between items-center">
            {steps.map((s, index) => (
              <div key={s.title} className="flex-1 text-center">
                <div
                  className={`inline-block w-10 h-10 rounded-full mb-2 ${
                    step > index + 1
                      ? 'bg-green-500 text-white'
                      : step === index + 1
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-300 text-gray-700'
                  } flex items-center justify-center text-lg font-semibold`}
                >
                  {step > index + 1 ? <FaCheck className="w-5 h-5" /> : index + 1}
                </div>
                <p
                  className={`text-sm font-medium ${
                    step >= index + 1 ? 'text-blue-600' : 'text-gray-500'
                  }`}
                >
                  {s.title}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="p-6">
          <CurrentStepComponent
            formData={formData}
            onNext={handleNext}
            onComplete={handleComplete}
            submitForm={() => document.getElementById(`step-${step}-form`)?.requestSubmit()}
          />
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between p-6 border-t border-gray-200">
          <Button
            title="Back"
            variant="ghost"
            onClick={handleBack}
            disabled={step === 1}
            icon={<FaArrowLeft />}
            className="px-6 py-3 bg-gray-100 hover:bg-gray-200 border border-gray-300 text-gray-700 rounded-lg transition-all duration-300"
          />
          <Button
            title={step === steps.length ? 'Finish' : 'Next'}
            variant="primary"
            onClick={() => document.getElementById(`step-${step}-form`)?.requestSubmit()}
            icon={step === steps.length ? <FaCheck /> : <FaArrowRight />}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300"
          />
        </div>
      </div>
    </div>
  );
};

export default AddItem;
