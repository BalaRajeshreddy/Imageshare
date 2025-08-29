import React from 'react';
import { ImageGridItem } from './ImageGridItem';
import { Skeleton } from './Skeleton';
import { ImageOff } from 'lucide-react';
import type { ImageWithUploader } from '../endpoints/images_GET.schema';
import type { User } from '../helpers/User';
import styles from './ImageGrid.module.css';

interface ImageGridProps {
  images: ImageWithUploader[];
  onImageClick: (index: number) => void;
  isLoading: boolean;
  currentUser: User | null;
  className?: string;
}

export const ImageGrid: React.FC<ImageGridProps> = ({
  images,
  onImageClick,
  isLoading,
  currentUser,
  className,
}) => {
  if (isLoading) {
    return (
      <div className={`${styles.grid} ${className ?? ''}`}>
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className={styles.imageSkeleton} />
        ))}
      </div>
    );
  }

  if (images.length === 0) {
    return (
      <div className={styles.emptyState}>
        <ImageOff size={48} className={styles.emptyIcon} />
        <h3 className={styles.emptyTitle}>No images yet</h3>
        <p className={styles.emptyText}>
          Be the first to upload an image to this album!
        </p>
      </div>
    );
  }

  return (
    <div className={`${styles.grid} ${className ?? ''}`}>
      {images.map((image, index) => (
        <ImageGridItem
          key={image.id}
          image={image}
          currentUser={currentUser}
          onClick={() => onImageClick(index)}
        />
      ))}
    </div>
  );
};