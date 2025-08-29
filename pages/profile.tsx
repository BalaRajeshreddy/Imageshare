import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { useUserProfile, useUpdateUserProfile } from '../helpers/useUserProfile';
import { schema as updateProfileSchema } from '../endpoints/user/profile_POST.schema';
import * as z from 'zod';
import { useForm, Form, FormItem, FormLabel, FormControl, FormMessage } from '../components/Form';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { Avatar, AvatarFallback, AvatarImage } from '../components/Avatar';
import { Skeleton } from '../components/Skeleton';
import { FileDropzone } from '../components/FileDropzone';
import { Album, Image as ImageIcon, Loader2, User, UploadCloud } from 'lucide-react';
import { toast } from 'sonner';
import styles from './profile.module.css';

const ProfilePage: React.FC = () => {
  const { data: userProfile, isFetching, isError, error } = useUserProfile();
  const updateUserMutation = useUpdateUserProfile();

  const form = useForm({
    schema: updateProfileSchema,
    defaultValues: {
      displayName: '',
      avatarUrl: '',
    },
  });

  const [previewAvatar, setPreviewAvatar] = useState<string | null>(null);

  useEffect(() => {
    if (userProfile) {
      form.setValues({
        displayName: userProfile.displayName,
        avatarUrl: userProfile.avatarUrl,
      });
      setPreviewAvatar(userProfile.avatarUrl);
    }
  }, [userProfile, form.setValues]);

  const getInitials = (name: string) => {
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  const handleFileSelect = (files: File[]) => {
    const file = files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setPreviewAvatar(base64String);
        form.setValues((prev) => ({ ...prev, avatarUrl: base64String }));
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = (values: z.infer<typeof updateProfileSchema>) => {
    const changedValues: Partial<typeof values> = {};
    if (values.displayName !== userProfile?.displayName) {
      changedValues.displayName = values.displayName;
    }
    if (values.avatarUrl !== userProfile?.avatarUrl) {
      changedValues.avatarUrl = values.avatarUrl;
    }

    if (Object.keys(changedValues).length === 0) {
      toast.info('No changes to save.');
      return;
    }

    updateUserMutation.mutate(changedValues, {
      onSuccess: (updatedUser) => {
        toast.success('Profile updated successfully!');
        setPreviewAvatar(updatedUser.avatarUrl);
      },
      onError: (err) => {
        if (err instanceof Error) {
          toast.error(`Update failed: ${err.message}`);
        } else {
          toast.error('An unknown error occurred.');
        }
      },
    });
  };

  if (isFetching && !userProfile) {
    return <ProfileSkeleton />;
  }

  if (isError) {
    return (
      <div className={styles.errorContainer}>
        <h2>Error loading profile</h2>
        <p>{error?.message || 'An unexpected error occurred.'}</p>
      </div>
    );
  }

  if (!userProfile) {
    return null;
  }

  return (
    <>
      <Helmet>
        <title>My Profile - Memories</title>
        <meta name="description" content="View and edit your user profile." />
      </Helmet>
      <div className={styles.pageContainer}>
        <header className={styles.header}>
          <h1>My Profile</h1>
          <p>View and manage your account details.</p>
        </header>

        <div className={styles.contentGrid}>
          <div className={styles.leftColumn}>
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>
                <User size={20} />
                Account Details
              </h2>
              <div className={styles.avatarSection}>
                <Avatar className={styles.profileAvatar}>
                  <AvatarImage src={previewAvatar ?? undefined} alt={userProfile.displayName} />
                  <AvatarFallback>{getInitials(userProfile.displayName)}</AvatarFallback>
                </Avatar>
                <div className={styles.userInfo}>
                  <p className={styles.displayName}>{userProfile.displayName}</p>
                  <p className={styles.email}>{userProfile.email}</p>
                </div>
              </div>
              <div className={styles.statsGrid}>
                <div className={styles.statItem}>
                  <Album size={24} className={styles.statIcon} />
                  <div>
                    <p className={styles.statValue}>{userProfile.albumsCreated}</p>
                    <p className={styles.statLabel}>Albums Created</p>
                  </div>
                </div>
                <div className={styles.statItem}>
                  <ImageIcon size={24} className={styles.statIcon} />
                  <div>
                    <p className={styles.statValue}>{userProfile.imagesUploaded}</p>
                    <p className={styles.statLabel}>Images Uploaded</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.rightColumn}>
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Edit Profile</h2>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className={styles.form}>
                  <FormItem name="displayName">
                    <FormLabel>Display Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter your display name"
                        value={form.values.displayName ?? ''}
                        onChange={(e) => form.setValues((prev) => ({ ...prev, displayName: e.target.value }))}
                        disabled={updateUserMutation.isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>

                  <FormItem name="avatarUrl">
                    <FormLabel>Avatar</FormLabel>
                    <FormControl>
                      <FileDropzone
                        onFilesSelected={handleFileSelect}
                        accept="image/png, image/jpeg, image/gif"
                        maxFiles={1}
                        maxSize={5 * 1024 * 1024} // 5MB
                        disabled={updateUserMutation.isPending}
                        icon={<UploadCloud size={36} />}
                        title="Click or drag to upload new avatar"
                        subtitle="PNG, JPG, GIF up to 5MB"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>

                  <Button type="submit" disabled={updateUserMutation.isPending} className={styles.submitButton}>
                    {updateUserMutation.isPending && <Loader2 size={16} className={styles.spinner} />}
                    {updateUserMutation.isPending ? 'Saving...' : 'Save Changes'}
                  </Button>
                </form>
              </Form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

const ProfileSkeleton: React.FC = () => (
  <div className={styles.pageContainer}>
    <header className={styles.header}>
      <Skeleton style={{ width: '200px', height: '2.5rem', marginBottom: 'var(--spacing-2)' }} />
      <Skeleton style={{ width: '300px', height: '1.25rem' }} />
    </header>
    <div className={styles.contentGrid}>
      <div className={styles.leftColumn}>
        <div className={styles.card}>
          <Skeleton style={{ width: '180px', height: '1.75rem', marginBottom: 'var(--spacing-6)' }} />
          <div className={styles.avatarSection}>
            <Skeleton style={{ width: '80px', height: '80px', borderRadius: 'var(--radius-full)' }} />
            <div className={styles.userInfo}>
              <Skeleton style={{ width: '150px', height: '1.5rem', marginBottom: 'var(--spacing-2)' }} />
              <Skeleton style={{ width: '200px', height: '1rem' }} />
            </div>
          </div>
          <div className={styles.statsGrid}>
            <div className={styles.statItem}>
              <Skeleton style={{ width: '24px', height: '24px', borderRadius: 'var(--radius-sm)' }} />
              <div>
                <Skeleton style={{ width: '40px', height: '1.5rem', marginBottom: 'var(--spacing-1)' }} />
                <Skeleton style={{ width: '100px', height: '1rem' }} />
              </div>
            </div>
            <div className={styles.statItem}>
              <Skeleton style={{ width: '24px', height: '24px', borderRadius: 'var(--radius-sm)' }} />
              <div>
                <Skeleton style={{ width: '40px', height: '1.5rem', marginBottom: 'var(--spacing-1)' }} />
                <Skeleton style={{ width: '110px', height: '1rem' }} />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={styles.rightColumn}>
        <div className={styles.card}>
          <Skeleton style={{ width: '150px', height: '1.75rem', marginBottom: 'var(--spacing-6)' }} />
          <div className={styles.form}>
            <Skeleton style={{ width: '100px', height: '1rem', marginBottom: 'var(--spacing-2)' }} />
            <Skeleton style={{ width: '100%', height: '2.5rem', marginBottom: 'var(--spacing-4)' }} />
            <Skeleton style={{ width: '80px', height: '1rem', marginBottom: 'var(--spacing-2)' }} />
            <Skeleton style={{ width: '100%', height: '120px', marginBottom: 'var(--spacing-6)' }} />
            <Skeleton style={{ width: '140px', height: '2.5rem' }} />
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default ProfilePage;