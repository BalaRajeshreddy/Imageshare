import React from 'react';
import { Skeleton } from './Skeleton';
import styles from './AlbumGridSkeleton.module.css';

export const AlbumGridSkeleton: React.FC = () => {
  return (
    <div className={styles.grid}>
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className={styles.card}>
          <Skeleton className={styles.thumbnail} />
          <div className={styles.content}>
            <Skeleton className={styles.title} />
            <Skeleton className={styles.descriptionLine1} />
            <Skeleton className={styles.descriptionLine2} />
            <div className={styles.footer}>
              <Skeleton className={styles.avatar} />
              <Skeleton className={styles.creatorName} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};