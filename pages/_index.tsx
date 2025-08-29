import React from 'react';
import { Helmet } from 'react-helmet';
import { useAlbums } from '../helpers/useAlbums';
import { AlbumGrid } from '../components/AlbumGrid';
import { AlbumGridSkeleton } from '../components/AlbumGridSkeleton';
import { CreateAlbumDialog } from '../components/CreateAlbumDialog';
import { Button } from '../components/Button';
import { Plus } from 'lucide-react';
import styles from './_index.module.css';

const IndexPage: React.FC = () => {
  const { data, isFetching, error } = useAlbums();

  const renderContent = () => {
    if (isFetching) {
      return <AlbumGridSkeleton />;
    }

    if (error) {
      return (
        <div className={styles.errorState}>
          <p>Failed to load albums. Please try again later.</p>
          <pre>{error.message}</pre>
        </div>
      );
    }

    if (!data || data.albums.length === 0) {
      return (
        <div className={styles.emptyState}>
          <h2>No Albums Yet</h2>
          <p>Get started by creating the first album for your team.</p>
          <CreateAlbumDialog>
            <Button>
              <Plus size={16} />
              Create First Album
            </Button>
          </CreateAlbumDialog>
        </div>
      );
    }

    return <AlbumGrid albums={data.albums} />;
  };

  return (
    <>
      <Helmet>
        <title>Dashboard | Company Memories</title>
        <meta name="description" content="Browse and manage company photo albums." />
      </Helmet>
      <div className={styles.pageContainer}>
        <header className={styles.header}>
          <h1 className={styles.title}>All Albums</h1>
          <CreateAlbumDialog>
            <Button>
              <Plus size={16} />
              Create Album
            </Button>
          </CreateAlbumDialog>
        </header>
        <main>{renderContent()}</main>
      </div>
    </>
  );
};

export default IndexPage;