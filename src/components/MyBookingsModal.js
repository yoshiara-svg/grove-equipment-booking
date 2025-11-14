import React, { useState, useMemo } from 'react';
import { X, Image as ImageIcon } from 'lucide-react';
import styles from './MyBookingsModal.module.css';

const MyBookingsModal = ({ 
  currentUser, 
  bookings, 
  equipment, 
  onClose 
}) => {
  const [filter, setFilter] = useState('今週');
  const [selectedDate, setSelectedDate] = useState('');

  // 週の開始日を取得（月曜日）
  const getStartOfWeek = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    d.setDate(d.getDate() + diff);
    d.setHours(0, 0, 0, 0);
    return d;
  };

  // 自分の予約データを取得
  const myBookings = useMemo(() => {
    if (!currentUser) return [];

    return Object.entries(bookings)
      .filter(([key, booking]) => booking.userId === currentUser.uid)
      .map(([key, booking]) => {
        const parts = key.split('-');
        const equipmentId = parseInt(parts[0]);
        const dateStr = parts.slice(1).join('-');
        const equipmentItem = equipment.find(e => e.id === equipmentId);
        
        return {
          key,
          equipmentId,
          date: new Date(dateStr + 'T00:00:00'),
          dateStr,
          equipment: equipmentItem,
          booking
        };
      })
      .filter(item => item.equipment && item.date >= new Date(new Date().setHours(0, 0, 0, 0)))
      .sort((a, b) => a.date - b.date);
  }, [bookings, currentUser, equipment]);

  // フィルター適用
  const filteredBookings = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    switch (filter) {
      case '今週': {
        const startOfWeek = getStartOfWeek(today);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);
        return myBookings.filter(b => b.date >= startOfWeek && b.date <= endOfWeek);
      }
      case '指定日': {
        if (!selectedDate) return [];
        const targetDate = new Date(selectedDate + 'T00:00:00');
        return myBookings.filter(b => 
          b.date.getFullYear() === targetDate.getFullYear() &&
          b.date.getMonth() === targetDate.getMonth() &&
          b.date.getDate() === targetDate.getDate()
        );
      }
      case '全期間':
      default:
        return myBookings;
    }
  }, [myBookings, filter, selectedDate]);

  // 日付ごとにグループ化
  const groupedBookings = useMemo(() => {
    const groups = {};
    filteredBookings.forEach(booking => {
      const dateKey = booking.dateStr;
      if (!groups[dateKey]) {
        groups[dateKey] = {
          date: booking.date,
          bookings: []
        };
      }
      groups[dateKey].bookings.push(booking);
    });
    return Object.values(groups).sort((a, b) => a.date - b.date);
  }, [filteredBookings]);

  // 日付フォーマット
  const formatDate = (date) => {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const days = ['日', '月', '火', '水', '木', '金', '土'];
    const dayOfWeek = days[date.getDay()];
    return `${month}/${day} (${dayOfWeek})`;
  };

  // 今日の日付（YYYY-MM-DD形式）
  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>📅 マイ予約</h2>
          <button onClick={onClose} className={styles.closeButton}>
            <X size={28} />
          </button>
        </div>

        <div className={styles.filters}>
          <button
            onClick={() => setFilter('今週')}
            className={filter === '今週' ? styles.filterButtonActive : styles.filterButton}
          >
            今週
          </button>
          <button
            onClick={() => setFilter('指定日')}
            className={filter === '指定日' ? styles.filterButtonActive : styles.filterButton}
          >
            指定日
          </button>
          <button
            onClick={() => setFilter('全期間')}
            className={filter === '全期間' ? styles.filterButtonActive : styles.filterButton}
          >
            全期間
          </button>
        </div>

        {filter === '指定日' && (
          <div className={styles.dateSelector}>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              min={todayStr}
              className={styles.dateInput}
            />
          </div>
        )}

        <div className={styles.content}>
          {groupedBookings.length === 0 ? (
            <div className={styles.empty}>
              {filter === '指定日' && !selectedDate 
                ? '日付を選択してください'
                : '選択した期間に予約はありません'}
            </div>
          ) : (
            groupedBookings.map((group) => (
              <div key={group.date.toISOString()} className={styles.dateGroup}>
                <div className={styles.dateHeader}>
                  {formatDate(group.date)}
                </div>
                <div className={styles.equipmentList}>
                  {group.bookings.map((booking) => (
                    <div key={booking.key} className={styles.equipmentItem}>
                      {booking.equipment.imageUrl ? (
                        <img 
                          src={booking.equipment.imageUrl} 
                          alt={booking.equipment.name}
                          className={styles.equipmentImage}
                        />
                      ) : (
                        <div className={styles.imagePlaceholder}>
                          <ImageIcon size={20} />
                        </div>
                      )}
                      <span className={styles.equipmentName}>
                        {booking.equipment.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
          
          {groupedBookings.length > 0 && (
            <div className={styles.summary}>
              予約: {filteredBookings.length}件
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyBookingsModal;