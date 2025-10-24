import { useState } from 'react';
import { useUpload } from '../../hooks/useUpload';
import toast from 'react-hot-toast';

const UploadCard = () => {
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const { mutate: upload, isPending, error } = useUpload();
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (validateFile(selectedFile)) {
        setFile(selectedFile);
      }
    }
  };
  
  const validateFile = (file: File): boolean => {
    if (!file.name.toLowerCase().endsWith('.xml')) {
      toast.error('Please select an XML file');
      return false;
    }
    
    if (file.size > 2 * 1024 * 1024) {
      toast.error('File size must be less than 2MB');
      return false;
    }
    
    return true;
  };
  
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };
  
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (validateFile(droppedFile)) {
        setFile(droppedFile);
      }
    }
  };
  
  const handleUpload = () => {
    if (!file) {
      toast.error('Please select a file');
      return;
    }
    
    upload(file, {
      onSuccess: () => {
        toast.success('File uploaded successfully!');
        setFile(null);
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.message || 'Upload failed');
      },
    });
  };
  
  return (
    <div className="card">
      <h2 className="text-xl font-bold mb-4">Upload Credit Report</h2>
      
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive
            ? 'border-primary-500 bg-primary-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="space-y-4">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            stroke="currentColor"
            fill="none"
            viewBox="0 0 48 48"
            aria-hidden="true"
          >
            <path
              d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          
          <div className="text-sm text-gray-600">
            <label
              htmlFor="file-upload"
              className="relative cursor-pointer rounded-md font-medium text-primary-600 hover:text-primary-500"
            >
              <span>Upload a file</span>
              <input
                id="file-upload"
                name="file-upload"
                type="file"
                accept=".xml"
                className="sr-only"
                onChange={handleFileChange}
                disabled={isPending}
              />
            </label>
            <p className="pl-1">or drag and drop</p>
          </div>
          
          <p className="text-xs text-gray-500">XML files up to 2MB</p>
          
          {file && (
            <div className="mt-4 text-sm text-gray-700">
              Selected: <span className="font-medium">{file.name}</span>
            </div>
          )}
        </div>
      </div>
      
      {error && (
        <div className="mt-4 text-red-600 text-sm">
          {(error as any).response?.data?.message || 'Upload failed'}
        </div>
      )}
      
      {file && (
        <div className="mt-6 flex gap-3">
          <button
            onClick={handleUpload}
            disabled={isPending}
            className="btn-primary flex-1"
          >
            {isPending ? 'Uploading...' : 'Upload & Process'}
          </button>
          <button
            onClick={() => setFile(null)}
            disabled={isPending}
            className="btn-secondary"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
};

export default UploadCard;

