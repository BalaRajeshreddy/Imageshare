import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from './Button';
import { Calendar, User, Images, ImageIcon } from 'lucide-react';
import { Album } from '../helpers/Album';
import styles from './AlbumGrid.module.css';

interface AlbumGridProps {
  albums: Album[];
}

export const AlbumGrid: React.FC<AlbumGridProps> = ({ albums }) => {
  const [imageLoadStates, setImageLoadStates] = useState<Record<number, 'loading' | 'loaded' | 'error'>>({});

  const handleImageLoad = (albumId: number) => {
    setImageLoadStates(prev => ({ ...prev, [albumId]: 'loaded' }));
  };

  const handleImageError = (albumId: number) => {
    setImageLoadStates(prev => ({ ...prev, [albumId]: 'error' }));
  };

  const getGradientForAlbum = (albumId: number) => {
    const gradients = [
      'linear-gradient(135deg, hsl(217, 91%, 60%) 0%, hsl(170, 75%, 40%) 100%)',
      'linear-gradient(135deg, hsl(260, 85%, 65%) 0%, hsl(340, 80%, 65%) 100%)',
      'linear-gradient(135deg, hsl(38, 92%, 50%) 0%, hsl(340, 80%, 65%) 100%)',
      'linear-gradient(135deg, hsl(170, 75%, 40%) 0%, hsl(260, 85%, 65%) 100%)',
      'linear-gradient(135deg, hsl(198, 93%, 60%) 0%, hsl(217, 91%, 60%) 100%)',
    ];
    return gradients[albumId % gradients.length];
  };

  return (
    <div className={styles.grid}>
      {albums.map((album) => {
        const imageState = imageLoadStates[album.id] || 'loading';
        const hasPreviewImage = !!album.previewImageUrl;
        
        return (
          <Link key={album.id} to={`/albums/${album.id}`} className={styles.albumCard}>
            <div className={styles.previewArea}>
              {hasPreviewImage ? (
                <>
                  <div 
                    className={`${styles.previewImage} ${imageState === 'loaded' ? styles.imageLoaded : ''}`}
                    style={{
                      backgroundImage: imageState === 'loaded' ? `url(${album.previewImageUrl})` : 'none'
                    }}
                  />
                  {imageState === 'loading' && (
                    <div className={styles.imageLoading}>
                      <div className={styles.loadingSkeleton} />
                    </div>
                  )}
                  {imageState === 'error' && (
                    <div className={styles.imagePlaceholder} style={{ background: getGradientForAlbum(album.id) }}>
                      <ImageIcon size={32} className={styles.placeholderIcon} />
                    </div>
                  )}
                  <img
                    src={album.previewImageUrl || ""}
                    alt=""
                    className={styles.hiddenImage}
                    onLoad={() => handleImageLoad(album.id)}
                    onError={() => handleImageError(album.id)}
                  />
                </>
              ) : (
                <div className={styles.imagePlaceholder} style={{ background: getGradientForAlbum(album.id) }}>
                  <ImageIcon size={32} className={styles.placeholderIcon} />
                </div>
              )}
            </div>
            
            <div className={styles.cardContent}>
              <div className={styles.cardHeader}>
                <h3 className={styles.albumTitle}>{album.name}</h3>
                <div className={styles.albumMeta}>
                  <div className={styles.metaItem}>
                    <User size={14} />
                    <span>{album.creatorDisplayName}</span>
                  </div>
                  {album.createdAt && (
                    <div className={styles.metaItem}>
                      <Calendar size={14} />
                      <span>{new Date(album.createdAt).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              </div>
              
              {album.description && (
                <p className={styles.albumDescription}>{album.description}</p>
              )}
              
              <div className={styles.cardFooter}>
                <div className={styles.imageCount}>
                  <Images size={16} />
                  <span>{album.imageCount || 0} images</span>
                </div>
                <Button variant="ghost" size="sm" className={styles.viewButton}>
                  View Images
                </Button>
              </div>
            </div>
            
            <div className={styles.cardOverlay} />
          </Link>
        );
      })}
    </div>
  );
};