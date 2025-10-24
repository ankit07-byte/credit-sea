import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

interface UploadResponse {
  success: boolean;
  message: string;
  data: {
    reportId: string;
    creditScore?: number;
  };
}

const uploadXml = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData();
  formData.append('file', file);
  
  const response = await api.post<UploadResponse>('/api/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  
  return response.data;
};

export const useUpload = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  
  return useMutation({
    mutationFn: uploadXml,
    onSuccess: (data) => {
      // Invalidate reports query to refetch
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      
      // Navigate to the report detail page
      navigate(`/reports/${data.data.reportId}`);
    },
  });
};

