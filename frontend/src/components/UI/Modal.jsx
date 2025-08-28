/* eslint-disable react/prop-types */
import React, { useEffect, useRef } from 'react';
import { FaTimes } from 'react-icons/fa';

import { Button } from './Button';
const Modal = ({
  modalType = 'info',
  header = { title: 'Modal', icon: null, bgColor: null },
  content,
  button1Title,
  button1Click,
  button2Title,
  button2Click,
  onClose,
  button1Disabled = false,
  button1Loading = false,
  button1Icon = null,
  button1IconSize = 12,
  button2Disabled = false,
  button2Loading = false,
  button2Icon = null,
  button2IconSize = 12,
}) => {
  const modalRef = useRef(null);
  const cancelButtonRef = useRef(null);

  // Dynamic styling based on modalType
  const typeStyles = {
    info: {
      bgColor: header.bgColor || 'bg-blue-100',
      borderColor: 'border-blue-100',
      iconBg: 'bg-blue-100',
      iconText: 'text-blue-600',
      buttonVariant: 'primary',
      buttonBg: 'bg-blue-600 hover:bg-blue-700',
    },
    danger: {
      bgColor: header.bgColor || 'bg-red-100',
      borderColor: 'border-red-100',
      iconBg: 'bg-red-100',
      iconText: 'text-red-600',
      buttonVariant: 'danger',
      buttonBg: 'bg-red-600 hover:bg-red-700',
    },
    success: {
      bgColor: header.bgColor || 'bg-green-100',
      borderColor: 'border-green-100',
      iconBg: 'bg-green-100',
      iconText: 'text-green-600',
      buttonVariant: 'success',
      buttonBg: 'bg-green-600 hover:bg-green-700',
    },
  };

  const styles = typeStyles[modalType] || typeStyles.info;

  // Focus management
  useEffect(() => {
    cancelButtonRef.current?.focus();
  }, []);

  // Handle backdrop click
  const handleBackdropClick = (e) => {
    if (modalRef.current && !modalRef.current.contains(e.target)) {
      onClose();
    }
  };

  // Handle Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 transition-opacity duration-300 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="generic-modal-title"
      onClick={handleBackdropClick}
    >
      <div
        ref={modalRef}
        className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden transform transition-all duration-300 scale-100"
      >
        {/* Header */}
        {/* Header */}
        <div
          className={`p-4 border-b ${styles.bgColor} ${styles.borderColor} flex items-center justify-between`}
        >
          <div className="flex items-center">
            {header.icon && (
              <div
                className={`h-10 w-10 rounded-full ${styles.iconBg} flex items-center justify-center ${styles.iconText} mr-3`}
              >
                {/* force default size 24px */}
                {React.cloneElement(header.icon, { size: header.icon.props.size || 24 })}
              </div>
            )}
            <h3 id="generic-modal-title" className="text-xl font-extrabold text-gray-900">
              {header.title}
            </h3>
          </div>
          <button
            title="Close"
            onClick={onClose}
            className="p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-200 transition-all duration-200"
            aria-label="Close modal"
          >
            <FaTimes className="h-6 w-6" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          <p className="mb-6 text-gray-900 text-base leading-relaxed">{content}</p>
        </div>

        {/* Footer */}
        <div className="p-4 bg-white border-t border-gray-200 flex justify-end gap-3">
          {button1Title && (
            <Button
              ref={cancelButtonRef}
              title={button1Title}
              variant="outline"
              size="md"
              onClick={button1Click}
              disabled={button1Disabled}
              loading={button1Loading}
              icon={button1Icon}
              iconSize={button1IconSize}
              className="border-gray-300 text-gray-700 hover:bg-gray-100"
            />
          )}
          {button2Title && (
            <Button
              title={button2Title}
              variant={styles.buttonVariant}
              size="md"
              onClick={button2Click}
              disabled={button2Disabled}
              loading={button2Loading}
              icon={button2Icon}
              iconSize={button2IconSize}
              className={styles.buttonBg}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export { Modal };
