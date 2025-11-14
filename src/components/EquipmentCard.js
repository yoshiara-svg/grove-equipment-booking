// 修正版: EquipmentCard.js
import React from 'react';
import { Image } from 'lucide-react';
import styles from './EquipmentCard.module.css';

const EquipmentCard = ({ equipment, booking, currentUser, onClick, isDisabled }) => {
  const isMyBooking = booking?.userId === currentUser?.uid;
  
  // カード全体のクラス名を決定
  const getCardClass = () => {
    const classes = [styles.card];
    
    if (isDisabled) {
      classes.push(styles.disabled);
    } else if (booking) {
      classes.push(isMyBooking ? styles.myBooking : styles.otherBooking);
    } else {
      classes.push(styles.available);
    }
    
    return classes.join(' ');
  };
  
  const getStatusText = () => {
    if (isDisabled) return '利用不可';
    if (booking) {
      return booking.userName || '予約済み';
    }
    return '予約可能';
  };

  const getClickHint = () => {
    if (isDisabled) return null;
    if (booking) {
      return isMyBooking ? 'タップでキャンセル' : null;
    }
    return 'タップで予約';
  };
  
  return (
    <div 
      className={getCardClass()}
      onClick={() => !isDisabled && onClick()}
    >
      {/* 画像エリア */}
      <div className={styles.imageWrapper}>
        {equipment.imageUrl ? (
          <img src={equipment.imageUrl} alt={equipment.name} className={styles.image} />
        ) : (
          <div className={styles.imagePlaceholder}>
            <Image size={40} />
          </div>
        )}
        
        {/* 停止中バッジ */}
        {equipment.status === 'inactive' && (
          <div className={styles.inactiveBadge}>停止中</div>
        )}
      </div>
      
      {/* コンテンツエリア */}
      <div className={styles.content}>
        <div className={styles.category}>
          {equipment.mainCategory || equipment.category}
        </div>
        
        <div className={styles.name}>
          {equipment.name}
        </div>

        {equipment.notes && (
          <div className={styles.notes}>
            ⚠️ {equipment.notes.length > 30 ? equipment.notes.slice(0, 30) + '...' : equipment.notes}
          </div>
        )}
      </div>
      
      {/* ステータスエリア */}
      <div className={styles.statusWrapper}>
        <div className={styles.status}>
          {getStatusText()}
        </div>
        {getClickHint() && (
          <div className={styles.clickHint}>
            {getClickHint()}
          </div>
        )}
      </div>
    </div>
  );
};

export default EquipmentCard;