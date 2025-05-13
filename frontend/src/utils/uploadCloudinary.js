const uploadPreset = import.meta.env.VITE_UPLOAD_PRESET;
const cloudName = import.meta.env.VITE_CLOUD_NAME;

const uploadImageToCloudinary = async (file) => {
  // eslint-disable-next-line no-undef
  const uploadData = new FormData();
  uploadData.append("file", file);
  uploadData.append("uploadPreset", uploadPreset);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: uploadData,
    }
  );

  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.message || "Failed to upload image");
  }

  const data = await res.json();
  return data;
};

export default uploadImageToCloudinary;
