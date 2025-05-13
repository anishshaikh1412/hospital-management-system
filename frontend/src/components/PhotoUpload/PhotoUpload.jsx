/* eslint-disable react/prop-types */
import { FaCamera, FaCheck } from 'react-icons/fa';

import Loading from '../Loader/Loading';
const PhotoUpload = ({ photoUploading, previewURL, handleFileInputChange, uploadStatus, selectedFile }) => (
  <div className="mb-5 flex items-center gap-3">
    {selectedFile && (
      <div className="relative group">
        <div className="w-16 h-16 rounded-full border-2 border-blue-500 flex items-center justify-center overflow-hidden">
          <img
            src={previewURL}
            alt="Preview"
            className="h-full w-full rounded-full object-cover transition-opacity group-hover:opacity-80"
          />
        </div>
      </div>
    )}
    <div className="relative">
      <input
        type="file"
        name="photo"
        id="customFile"
        onChange={handleFileInputChange}
        accept=".jpg,.png,.jpeg"
        className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
      />
      <label
        htmlFor="customFile"
        className="px-4 py-2 bg-blue-600 text-white rounded cursor-pointer flex items-center gap-2 hover:bg-blue-700 transition-colors duration-300"
      >
        {photoUploading ? (
          <Loading />
        ) : (
          <>
            {uploadStatus === 'success' ? <FaCheck className="text-green-500" /> : <FaCamera />}
            {selectedFile ? "Change Photo" : "Upload Photo"}
          </>
        )}
      </label>
    </div>
  </div>
);

export default PhotoUpload;
