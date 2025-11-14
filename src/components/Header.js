import React from 'react';
import { LogIn, LogOut, Settings, Download, Calendar } from 'lucide-react';
import styles from './Header.module.css';

const Header = ({ 
  currentUser, 
  loginWithGoogle, 
  logout, 
  setShowManagementModal,
  setShowMyBookingsModal,
  exportToCSV 
}) => {
  return (
    <div className={styles.header}>
      <div className={styles.headerInner}>
        <div className={styles.titleWrapper}>
          <img 
            src="/logo.png" 
            alt="Grove Tokyo" 
            className={styles.logo}
          />
          <h1 className={styles.title}>
            制作部機材予約システム
          </h1>
        </div>
        
        <div className={styles.controls}>
          {currentUser ? (
            <>
              <div className={styles.userInfo}>
                {currentUser.photoURL && (
                  <img src={currentUser.photoURL} alt="プロフィール" className={styles.profileImage} />
                )}
                <div>
                  <div className={styles.loginStatus}>ログイン中</div>
                  <div className={styles.displayName}>{currentUser.displayName}</div>
                </div>
              </div>
              <button onClick={logout} className={styles.buttonSecondary}>
                <LogOut size={18} />
                ログアウト
              </button>
            </>
          ) : (
            <button onClick={loginWithGoogle} className={styles.buttonPrimary}>
              <LogIn size={18} />
              Googleでログイン
            </button>
          )}
          
          <button onClick={() => setShowManagementModal(true)} className={styles.buttonPrimary}>
            <Settings size={18} />
            機材管理
          </button>
          
          <button onClick={exportToCSV} className={styles.buttonGreen}>
            <Download size={18} />
            CSV
          </button>
        </div>
      </div>
    </div>
  );
};

export default Header;