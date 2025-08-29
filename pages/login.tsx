import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Image } from 'lucide-react';
import { PasswordLoginForm } from '../components/PasswordLoginForm';
import { PasswordRegisterForm } from '../components/PasswordRegisterForm';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/Tabs';
import styles from './login.module.css';

const LoginPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState('login');

  const getHeaderContent = () => {
    if (activeTab === 'login') {
      return {
        title: 'Welcome Back',
        subtitle: 'Log in to access the company\'s shared moments.'
      };
    } else {
      return {
        title: 'Join Our Team',
        subtitle: 'Create an account to start sharing memories with your colleagues.'
      };
    }
  };

  const { title, subtitle } = getHeaderContent();

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.loginContainer}>
        <div className={styles.header}>
          <Link to="/" className={styles.logo}>
            <Image size={32} className={styles.logoIcon} />
            <h1 className={styles.logoText}>Memories</h1>
          </Link>
          <h2 className={styles.title}>{title}</h2>
          <p className={styles.subtitle}>{subtitle}</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className={styles.tabs}>
          <TabsList className={styles.tabsList}>
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="signup">Sign Up</TabsTrigger>
          </TabsList>
          
          <TabsContent value="login" className={styles.tabContent}>
            <PasswordLoginForm />
          </TabsContent>
          
          <TabsContent value="signup" className={styles.tabContent}>
            <PasswordRegisterForm />
          </TabsContent>
        </Tabs>

        {activeTab === 'login' && (
          <div className={styles.testCredentials}>
            <h3 className={styles.testCredentialsTitle}>Test Account</h3>
            <p>
              <strong>Email:</strong> balar452@gmail.com
            </p>
            <p>
              <strong>Password:</strong> Video-Shirt-9-Bravo-Echo
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginPage;