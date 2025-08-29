import React from 'react';
import { Link } from 'react-router-dom';
import { Download, Home } from 'lucide-react';
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from './Breadcrumb';
import { Button } from './Button';
import { useAlbumDownload } from '../helpers/useAlbumDownload';
import type { AlbumWithCreator } from '../endpoints/albums_GET.schema';
import styles from './AlbumHeader.module.css';

interface AlbumHeaderProps {
  album: AlbumWithCreator;
  className?: string;
}

export const AlbumHeader: React.FC<AlbumHeaderProps> = ({ album, className }) => {
  const { downloadZip, isDownloading } = useAlbumDownload();

  const handleDownload = () => {
    downloadZip(album.id);
  };

  const creationDate = album.createdAt 
    ? new Date(album.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Unknown date';

  return (
    <header className={`${styles.header} ${className ?? ''}`}>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/"><Home size={14} /> Home</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{album.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className={styles.titleContainer}>
        <div>
          <h1 className={styles.title}>{album.name}</h1>
          <p className={styles.meta}>
            Created by {album.creatorDisplayName} on {creationDate}
          </p>
        </div>
        <Button onClick={handleDownload} disabled={isDownloading}>
          <Download size={16} />
          {isDownloading ? 'Downloading...' : 'Download Album (ZIP)'}
        </Button>
      </div>

      {album.description && (
        <p className={styles.description}>{album.description}</p>
      )}
    </header>
  );
};