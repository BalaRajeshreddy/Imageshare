import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from './Dialog';
import { Button } from './Button';
import { Avatar, AvatarFallback, AvatarImage } from './Avatar';
import { useDeleteImage } from '../helpers/useImages';
import { ChevronLeft, ChevronRight, Download, Trash2, User as UserIcon } from 'lucide-react';
import type { ImageWithUploader } from '../endpoints/images_GET.schema';
import type { User } from '../helpers/User';
import styles from './ImageViewer.module.css';

interface ImageViewerProps {
  images: ImageWithUploader[];
  startIndex: number;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
  currentUser: User | null;
  className?: string;
}

export const ImageViewer: React.FC<ImageViewerProps> = ({
  images,
  startIndex,
  onClose,
  onNext,
  onPrev,
  currentUser,
  className,
}) => {
  const image = images[startIndex];
  const deleteImageMutation = useDeleteImage();

  if (!image) return null;

  const canDelete =
    currentUser?.role === 'admin' ||
    currentUser?.id === image.uploadedByUserId;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = image.imageData;
    link.download = image.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this image?')) {
      deleteImageMutation.mutate({ imageId: image.id }, {
        onSuccess: () => {
          onClose();
        }
      });
    }
  };

  const creationDate = image.createdAt
    ? new Date(image.createdAt).toLocaleString('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : 'Unknown date';

  const uploaderInitials = image.uploaderDisplayName
    .split(' ')
    .map((n) => n[0])
    .join('');

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className={`${styles.content} ${className ?? ''}`}>
        <DialogHeader className={styles.header}>
          <DialogTitle className={styles.title}>{image.filename}</DialogTitle>
          <DialogDescription className={styles.description}>
            Uploaded on {creationDate}
          </DialogDescription>
        </DialogHeader>

        <div className={styles.imageContainer}>
          <img src={image.imageData} alt={image.filename} className={styles.image} />
          {images.length > 1 && (
            <>
              <Button size="icon" className={`${styles.navButton} ${styles.prevButton}`} onClick={onPrev}>
                <ChevronLeft />
              </Button>
              <Button size="icon" className={`${styles.navButton} ${styles.nextButton}`} onClick={onNext}>
                <ChevronRight />
              </Button>
            </>
          )}
        </div>

        <DialogFooter className={styles.footer}>
          <div className={styles.uploaderInfo}>
            <Avatar>
              <AvatarImage src={image.uploaderAvatarUrl ?? undefined} alt={image.uploaderDisplayName} />
              <AvatarFallback>{uploaderInitials || <UserIcon size={16} />}</AvatarFallback>
            </Avatar>
            <span>{image.uploaderDisplayName}</span>
          </div>
          <div className={styles.actions}>
            <Button variant="outline" onClick={handleDownload}>
              <Download size={16} /> Download
            </Button>
            {canDelete && (
              <Button
                variant="destructive"
                onClick={handleDelete}
                disabled={deleteImageMutation.isPending}
              >
                <Trash2 size={16} /> {deleteImageMutation.isPending ? 'Deleting...' : 'Delete'}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};