import { useState, useCallback } from 'react';
import { toast } from 'sonner';
import { getAlbumsDownloadZip } from '../endpoints/albums/download-zip_GET.schema';

export const useAlbumDownload = () => {
  const [isDownloading, setIsDownloading] = useState(false);

  const downloadZip = useCallback(async (albumId: number) => {
    setIsDownloading(true);
    toast.info('Preparing your download...');

    try {
      const { blob, filename } = await getAlbumsDownloadZip({ albumId });
      
      // Create download link with the proper filename from the server
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      toast.success('Download started successfully!');
    } catch (error) {
      console.error('Failed to download album zip:', error);
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      toast.error(`Download failed: ${errorMessage}`);
    } finally {
      setIsDownloading(false);
    }
  }, []);

  return { downloadZip, isDownloading };
};