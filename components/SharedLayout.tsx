import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../helpers/useAuth';
import { Avatar, AvatarFallback, AvatarImage } from './Avatar';
import { Button } from './Button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './DropdownMenu';
import { Image, LogOut, User as UserIcon } from 'lucide-react';
import styles from './SharedLayout.module.css';

export const SharedLayout: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { authState, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getInitials = (name: string) => {
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          <Image size={28} className={styles.logoIcon} />
          <span className={styles.logoText}>Memories</span>
        </Link>
        <div className={styles.nav}>
          {authState.type === 'authenticated' ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className={styles.avatarButton}>
                  <Avatar>
                    <AvatarImage
                      src={authState.user.avatarUrl ?? undefined}
                      alt={authState.user.displayName}
                    />
                    <AvatarFallback>
                      {getInitials(authState.user.displayName)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  <div className={styles.userEmail}>
                    {authState.user.displayName}
                  </div>
                  <div className={styles.userDisplayName}>
                    {authState.user.email}
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/profile')}>
                  <UserIcon className={styles.menuIcon} />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className={styles.logoutItem}>
                  <LogOut className={styles.menuIcon} />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild>
              <Link to="/login">Log In</Link>
            </Button>
          )}
        </div>
      </header>
      <main className={styles.mainContent}>{children}</main>
    </div>
  );
};