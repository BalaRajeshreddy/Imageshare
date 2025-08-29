import React from 'react';
import { MoreVertical, Download, Trash2 } from 'lucide-react';
import { useDeleteImage } from '../helpers/useImages';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './DropdownMenu';
import { Button } from './Button';
import type { ImageWithUploader } from '../endpoints/images_GET.schema';
import type { User } from '../helpers/User';
import styles from './ImageGridItem.module.css';

interface ImageGridItemProps {
  image: ImageWithUploader;
  currentUser: User | null;
  onClick: () => void;
  className?: string;
}

export const ImageGridItem: React.FC<ImageGridItemProps> = ({
  image,
  currentUser,
  onClick,
  className,
}) => {
  const deleteImageMutation = useDeleteImage();

  const canDelete =
    currentUser?.role === 'admin' ||
    currentUser?.id === image.uploadedByUserId;

  const handleDownload = (e: React.MouseEvent) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = image.imageData;
    link.download = image.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Are you sure you want to delete this image?')) {
      deleteImageMutation.mutate({ imageId: image.id });
    }
  };

  return (
    <div className={`${styles.item} ${className ?? ''}`} onClick={onClick}>
      <img
        src={image.imageData}
        alt={image.filename}
        className={styles.image}
        loading="lazy"
      />
      <div className={styles.overlay}>
        <div className={styles.filename}>{image.filename}</div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              className={styles.menuButton}
              onClick={(e) => e.stopPropagation()}
            >
              <MoreVertical size={16} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent onClick={(e) => e.stopPropagation()}>
            <DropdownMenuItem onClick={handleDownload}>
              <Download size={14} className={styles.menuIcon} />
              Download
            </DropdownMenuItem>
            {canDelete && (
              <DropdownMenuItem
                onClick={handleDelete}
                disabled={deleteImageMutation.isPending}
                className={styles.deleteItem}
              >
                <Trash2 size={14} className={styles.menuIcon} />
                {deleteImageMutation.isPending ? 'Deleting...' : 'Delete'}
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};