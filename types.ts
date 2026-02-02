
export interface FileUploadResult {
  id: string;
  url: string;
  rawUrl: string;
  name: string;
  size: number;
  type: string;
  timestamp: number;
  aiDescription?: string;
}

export interface TmpFilesResponse {
  status: string;
  data: {
    url: string;
    metadata: {
      id: string;
      name: string;
      size: number;
      type: string;
    }
  }
}
