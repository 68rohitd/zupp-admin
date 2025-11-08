import React from 'react';

interface ImageUploadProps {
  onImagesChange: (images: File[]) => void;
}

const ImageUpload: React.FC<ImageUploadProps> = ({ onImagesChange }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      onImagesChange(Array.from(e.target.files));
    }
  };

  return (
    <div className="form-section">
      <h2>Upload Images</h2>
      <input type="file" multiple onChange={handleFileChange} accept="image/*" />
    </div>
  );
};

export default ImageUpload;
