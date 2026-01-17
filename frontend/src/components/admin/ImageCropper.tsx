import React, { useState } from 'react';
import Cropper, { Area } from 'react-easy-crop';

interface ImageCropperProps {
  src: string;
  //onCrop: (croppedArea: Area) => void;
  onCrop: (croppedArea: { x: number; y: number; width: number; height: number }) => Promise<void>;
  onClose: () => void;
}

export default function ImageCropper({ src, onCrop, onClose }: ImageCropperProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState<Area | null>(null);

  const onCropComplete = (_: Area, croppedAreaPixels: Area) => {
    setCroppedArea(croppedAreaPixels);
  };

  const handleCrop = () => {
    if (croppedArea) {
      onCrop(croppedArea);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-4 rounded-lg max-w-4xl w-full">
        <div className="relative" style={{ height: 400 }}>
          <Cropper
            image={src}
            crop={crop}
            zoom={zoom}
            aspect={4 / 3}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
          />
        </div>
        <div className="mt-4 flex justify-between">
          <input
            type="range"
            min="1"
            max="3"
            step="0.1"
            value={zoom}
            onChange={(e) => setZoom(parseFloat(e.target.value))}
            className="w-32"
          />
          <div>
            <button
              onClick={onClose}
              className="px-4 py-2 mr-2 bg-gray-500 text-white rounded"
            >
              Cancel
            </button>
            <button
              onClick={handleCrop}
              className="px-4 py-2 bg-blue-600 text-white rounded"
            >
              Crop
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}