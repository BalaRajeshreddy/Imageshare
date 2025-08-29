import React, { useState, useCallback } from 'react';
import { useUploadImage } from '../helpers/useImages';
import { FileDropzone } from './FileDropzone';
import { UploadCloud, X, FileImage, CheckCircle, AlertTriangle } from 'lucide-react';
import { Button } from './Button';
import styles from './UploadManager.module.css';

interface UploadManagerProps {
  albumId: number;
  className?: string;
}

type UploadStatus = 'queued' | 'uploading' | 'success' | 'error';

interface UploadingFile {
  id: string;
  file: File;
  status: UploadStatus;
  errorMessage?: string;
}

export const UploadManager: React.FC<UploadManagerProps> = ({ albumId, className }) => {
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
  const uploadImageMutation = useUploadImage();

  const handleFilesSelected = useCallback((files: File[]) => {
    const newFiles: UploadingFile[] = files.map(file => ({
      id: `${file.name}-${file.lastModified}`,
      file,
      status: 'queued',
    }));
    setUploadingFiles(prev => [...prev, ...newFiles]);
    processQueue(newFiles);
  }, []);

  const processQueue = (filesToProcess: UploadingFile[]) => {
    filesToProcess.forEach(uploadingFile => {
      setUploadingFiles(prev => prev.map(f => f.id === uploadingFile.id ? { ...f, status: 'uploading' } : f));
      
      const reader = new FileReader();
      reader.readAsDataURL(uploadingFile.file);
      reader.onload = () => {
        const imageData = reader.result as string;
        uploadImageMutation.mutate({
          albumId,
          filename: uploadingFile.file.name,
          contentType: uploadingFile.file.type,
          imageData,
        }, {
          onSuccess: () => {
            setUploadingFiles(prev => prev.map(f => f.id === uploadingFile.id ? { ...f, status: 'success' } : f));
          },
          onError: (error) => {
            setUploadingFiles(prev => prev.map(f => f.id === uploadingFile.id ? { ...f, status: 'error', errorMessage: error.message } : f));
          }
        });
      };
      reader.onerror = () => {
        setUploadingFiles(prev => prev.map(f => f.id === uploadingFile.id ? { ...f, status: 'error', errorMessage: 'Failed to read file' } : f));
      };
    });
  };

  const removeFile = (id: string) => {
    setUploadingFiles(prev => prev.filter(f => f.id !== id));
  };

  const clearCompleted = () => {
    setUploadingFiles(prev => prev.filter(f => f.status === 'uploading' || f.status === 'queued'));
  };

  return (
    <div className={`${styles.container} ${className ?? ''}`}>
      <FileDropzone
        onFilesSelected={handleFilesSelected}
        accept="image/*"
        maxFiles={10}
        maxSize={10 * 1024 * 1024} // 10MB
        icon={<UploadCloud size={48} />}
        title="Click to upload or drag and drop images"
        subtitle="PNG, JPG, GIF up to 10MB. Up to 10 files."
        disabled={uploadImageMutation.isPending}
      />
      {uploadingFiles.length > 0 && (
        <div className={styles.queueContainer}>
          <div className={styles.queueHeader}>
            <h4>Upload Queue</h4>
            <Button variant="link" size="sm" onClick={clearCompleted}>Clear Completed</Button>
          </div>
          <ul className={styles.fileList}>
            {uploadingFiles.map(item => (
              <li key={item.id} className={styles.fileItem}>
                <FileImage size={24} className={styles.fileIcon} />
                <div className={styles.fileInfo}>
                  <span className={styles.fileName}>{item.file.name}</span>
                  {item.status === 'error' && <span className={styles.errorMessage}>{item.errorMessage}</span>}
                </div>
                <div className={styles.statusContainer}>
                  {item.status === 'uploading' && <div className={styles.spinner} />}
                  {item.status === 'success' && <CheckCircle size={20} className={styles.successIcon} />}
                  {item.status === 'error' && <AlertTriangle size={20} className={styles.errorIcon} />}
                  <Button variant="ghost" size="icon-sm" onClick={() => removeFile(item.id)}>
                    <X size={16} />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};