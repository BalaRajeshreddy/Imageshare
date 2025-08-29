import React, { useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { useImages } from "../helpers/useImages";
import { useAlbums } from "../helpers/useAlbums";
import { useAuth } from "../helpers/useAuth";
import { AlbumHeader } from "../components/AlbumHeader";
import { ImageGrid } from "../components/ImageGrid";
import { ImageViewer } from "../components/ImageViewer";
import { UploadManager } from "../components/UploadManager";
import { Skeleton } from "../components/Skeleton";
import { AlertCircle } from "lucide-react";
import styles from "./albums.$albumId.module.css";

export default function AlbumDetailPage() {
  const { albumId: albumIdParam } = useParams<{ albumId: string }>();
  const albumId = albumIdParam ? parseInt(albumIdParam, 10) : null;

  const { authState } = useAuth();
  const { data: albumsData, isFetching: isAlbumsFetching, error: albumsError } = useAlbums();
  const { data: imagesData, isFetching: isImagesFetching, error: imagesError } = useImages(albumId);

  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);

  const album = useMemo(() => {
    if (!albumsData || !albumId) return null;
    return albumsData.albums.find((a) => a.id === albumId);
  }, [albumsData, albumId]);

  const images = imagesData?.images ?? [];
  const isFetching = isAlbumsFetching || isImagesFetching;

  const handleImageClick = (index: number) => {
    setSelectedImageIndex(index);
  };

  const handleCloseViewer = () => {
    setSelectedImageIndex(null);
  };

  const handleNextImage = () => {
    if (selectedImageIndex !== null) {
      setSelectedImageIndex((prevIndex) => (prevIndex! + 1) % images.length);
    }
  };

  const handlePrevImage = () => {
    if (selectedImageIndex !== null) {
      setSelectedImageIndex((prevIndex) => (prevIndex! - 1 + images.length) % images.length);
    }
  };

  if (isFetching && !album) {
    return (
      <div className={styles.container}>
        <Skeleton style={{ height: '4rem', width: '300px', marginBottom: 'var(--spacing-4)' }} />
        <Skeleton style={{ height: '2rem', width: '500px', marginBottom: 'var(--spacing-8)' }} />
        <div className={styles.grid}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className={styles.imageSkeleton} />
          ))}
        </div>
      </div>
    );
  }

  const error = albumsError || imagesError;
  if (error) {
    return (
      <div className={styles.errorContainer}>
        <AlertCircle size={48} className={styles.errorIcon} />
        <h2>Failed to load album</h2>
        <p>{error instanceof Error ? error.message : "An unknown error occurred."}</p>
        <Link to="/" className={styles.errorLink}>Go back to Albums</Link>
      </div>
    );
  }

  if (!album) {
    return (
      <div className={styles.errorContainer}>
        <AlertCircle size={48} className={styles.errorIcon} />
        <h2>Album not found</h2>
        <p>The album you are looking for does not exist or you do not have permission to view it.</p>
        <Link to="/" className={styles.errorLink}>Go back to Albums</Link>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{album.name} - Company Photos</title>
        <meta name="description" content={album.description || `View images in the ${album.name} album.`} />
      </Helmet>
      <div className={styles.container}>
        <AlbumHeader album={album} />
        
        <UploadManager albumId={album.id} />

        <ImageGrid
          images={images}
          onImageClick={handleImageClick}
          isLoading={isImagesFetching}
          currentUser={authState.type === 'authenticated' ? authState.user : null}
        />

        {selectedImageIndex !== null && (
          <ImageViewer
            images={images}
            startIndex={selectedImageIndex}
            onClose={handleCloseViewer}
            onNext={handleNextImage}
            onPrev={handlePrevImage}
            currentUser={authState.type === 'authenticated' ? authState.user : null}
          />
        )}
      </div>
    </>
  );
}