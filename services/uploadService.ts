
import { FileUploadResult } from '../types';

export const uploadFile = async (file: File): Promise<FileUploadResult> => {
  const formData = new FormData();
  formData.append('file', file);

  try {
    // tmpfiles.org is excellent for public raw file hosting with direct access
    const response = await fetch('https://tmpfiles.org/api/v1/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errData = await response.json();
      throw new Error(errData?.message || 'Falha no upload do arquivo');
    }

    const result = await response.json();
    
    // API logic:
    // URL: https://tmpfiles.org/123456/name.txt
    // RAW: https://tmpfiles.org/dl/123456/name.txt
    const baseUrl = result.data.url;
    const rawUrl = baseUrl.replace('tmpfiles.org/', 'tmpfiles.org/dl/');

    return {
      id: Math.random().toString(36).substring(7) + Date.now(),
      url: baseUrl,
      rawUrl: rawUrl,
      name: file.name,
      size: file.size,
      type: file.type,
      timestamp: Date.now(),
    };
  } catch (error) {
    console.error('Upload error:', error);
    throw error;
  }
};
