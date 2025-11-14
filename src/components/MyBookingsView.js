// ファイルパス: src/components/MyBookingsView.js
import React, { useState, useMemo } from 'react';
import { Calendar, Grid, List } from 'lucide-react';
import styles from './MyBookingsView.module.css';

const MyBookingsView = ({
  currentUser,
  bookings,
  equipment,
  removeBooking,
}) => {
  const [filterMode, setFilterMode] = useState('week'); // 'week', 'day', 'all'
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [displayMode, setDisplayMode] = useState('table'); // 'grid', 'table'
  const [sortMode, setSortMode] = useState('category'); // 'category', 'name'
  const [expandedCategories, setExpandedCategories] = useState({});
  
  const dateInputRef = React.useRef(null);
  
  // 日付フォーマット
  const formatDate = (date) => {
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `${month}/${day}`;
  };
  
  const formatFullDate = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const dayNames = ['日', '月', '火', '水', '木', '金', '土'];
    const dayName = dayNames[date.getDay()];
    return `${year}年${month}月${day}日（${dayName}）`;
  };
  
  // 今週の日付範囲を取得
  const getWeekDates = () => {
    const today = new Date();
    const endDate = new Date(today);
    endDate.setDate(today.getDate() + 6); // 今日から7日間
    return { start: today, end: endDate };
  };
  
  // 自分の予約のみフィルタリング
  const myBookings = useMemo(() => {
    if (!currentUser) return [];
    
    const result = [];
    
    Object.keys(bookings).forEach(key => {
      const booking = bookings[key];
      if (booking.userId === currentUser.uid) {
        // キーから equipmentId と date を抽出
        const parts = key.split('-');
        const equipmentId = parseInt(parts[0]);
        const dateStr = `${parts[1]}-${parts[2]}-${parts[3]}`;
        const date = new Date(dateStr + 'T00:00:00');
        
        // 機材情報を取得
        const eq = equipment.find(e => e.id === equipmentId);
        
        if (eq) {
          result.push({
            key,
            equipmentId,
            date,
            dateStr,
            equipment: eq,
            booking,
          });
        }
      }
    });
    
    // 日付順にソート
    return result.sort((a, b) => a.date - b.date);
  }, [bookings, equipment, currentUser]);
  
  // フィルター適用
  const filteredBookings = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return myBookings.filter(item => {
      const itemDate = new Date(item.date);
      itemDate.setHours(0, 0, 0, 0);
      
      // 過去の予約は除外
      if (itemDate < today) return false;
      
      if (filterMode === 'week') {
        const { end } = getWeekDates();
        return itemDate <= end;
      } else if (filterMode === 'day') {
        const selected = new Date(selectedDate);
        selected.setHours(0, 0, 0, 0);
        return itemDate.getTime() === selected.getTime();
      } else {
        // 'all' - 未来すべて
        return true;
      }
    });
  }, [myBookings, filterMode, selectedDate]);
  
  // 日付ごとにグループ化
  const groupedByDate = useMemo(() => {
    const groups = {};
    
    filteredBookings.forEach(item => {
      const dateKey = item.dateStr;
      if (!groups[dateKey]) {
        groups[dateKey] = {
          date: item.date,
          items: [],
        };
      }
      groups[dateKey].items.push(item);
    });
    
    return Object.keys(groups)
      .sort()
      .map(key => groups[key]);
  }, [filteredBookings]);
  
  // 日付内でカテゴリごとにグループ化
  const groupByCategory = (items) => {
    const groups = {};
    
    items.forEach(item => {
      const category = item.equipment.mainCategory || item.equipment.category || 'その他';
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(item);
    });
    
    return groups;
  };
  
  // 【改善】安定したソート処理
  const sortItems = (items) => {
    return [...items].sort((a, b) => {
      if (sortMode === 'name') {
        // 名前順モード
        if (a.equipment.name !== b.equipment.name) {
          return a.equipment.name.localeCompare(b.equipment.name, 'ja');
        }
        // 同じ名前の場合はIDで安定ソート
        return String(a.equipment.id).localeCompare(String(b.equipment.id));
      } else {
        // カテゴリ順モード（デフォルト）
        // 1. mainCategoryで比較
        const categoryA = a.equipment.mainCategory || a.equipment.category || 'その他';
        const categoryB = b.equipment.mainCategory || b.equipment.category || 'その他';
        if (categoryA !== categoryB) {
          return categoryA.localeCompare(categoryB, 'ja');
        }
        
        // 2. subCategoryで比較
        const subCategoryA = a.equipment.subCategory || '';
        const subCategoryB = b.equipment.subCategory || '';
        if (subCategoryA !== subCategoryB) {
          return subCategoryA.localeCompare(subCategoryB, 'ja');
        }
        
        // 3. orderで比較
        const orderA = a.equipment.order || 0;
        const orderB = b.equipment.order || 0;
        if (orderA !== orderB) {
          return orderA - orderB;
        }
        
        // 4. 名前で比較
        if (a.equipment.name !== b.equipment.name) {
          return a.equipment.name.localeCompare(b.equipment.name, 'ja');
        }
        
        // 5. IDで安定ソート
        return String(a.equipment.id).localeCompare(String(b.equipment.id));
      }
    });
  };
  
  // カテゴリの折りたたみトグル
  const toggleCategory = (dateKey, category) => {
    const key = `${dateKey}-${category}`;
    setExpandedCategories(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };
  
  // デフォルトで開くカテゴリ（5件以上）
  const isCategoryExpanded = (dateKey, category, itemCount) => {
    const key = `${dateKey}-${category}`;
    if (expandedCategories[key] !== undefined) {
      return expandedCategories[key];
    }
    // デフォルト: 5件以上なら開く
    return itemCount >= 5;
  };
  
  // 個別キャンセル処理
  const handleCancel = (item) => {
    const equipmentName = item.equipment.name;
    const dateStr = formatFullDate(item.date);
    
    if (window.confirm(`予約をキャンセルしますか？\n\n機材: ${equipmentName}\n日付: ${dateStr}`)) {
      removeBooking(item.key);
    }
  };
  
  // 全てキャンセル処理
  const handleCancelAll = (dateGroup) => {
    const dateStr = formatFullDate(dateGroup.date);
    const categoryGroups = groupByCategory(dateGroup.items);
    
    let message = `${dateStr}の予約を全てキャンセルしますか？\n\n`;
    
    Object.keys(categoryGroups).forEach(category => {
      message += `${category}: ${categoryGroups[category].length}件\n`;
    });
    
    message += `\n合計: ${dateGroup.items.length}件`;
    
    if (window.confirm(message)) {
      dateGroup.items.forEach(item => {
        removeBooking(item.key);
      });
    }
  };
  
  // カレンダーを開く
  const openCalendar = () => {
    if (dateInputRef.current) {
      dateInputRef.current.showPicker();
    }
  };
  
  return (
    <div className={styles.container}>
      {/* フィルターボタン */}
      <div className={styles.filterButtons}>
        <button
          onClick={() => setFilterMode('week')}
          className={filterMode === 'week' ? styles.filterButtonActive : styles.filterButton}
        >
          今週
        </button>
        
        <button
          onClick={() => setFilterMode('day')}
          className={filterMode === 'day' ? styles.filterButtonActive : styles.filterButton}
        >
          指定日
        </button>
        
        <button
          onClick={() => setFilterMode('all')}
          className={filterMode === 'all' ? styles.filterButtonActive : styles.filterButton}
        >
          全期間
        </button>
      </div>
      
      {/* 指定日選択 */}
      {filterMode === 'day' && (
        <div className={styles.dateSelector} onClick={openCalendar}>
          <input
            ref={dateInputRef}
            type="date"
            value={selectedDate.toISOString().split('T')[0]}
            onChange={(e) => {
              const newDate = new Date(e.target.value + 'T00:00:00');
              setSelectedDate(newDate);
            }}
            className={styles.datePickerInput}
          />
          <div className={styles.dateDisplay}>
            <Calendar size={20} />
            <span>{formatFullDate(selectedDate)}</span>
          </div>
        </div>
      )}
      
      {/* 表示モード切り替え + ソート */}
      <div className={styles.controlBar}>
        <div className={styles.displayModeButtons}>
          <span className={styles.controlLabel}>表示:</span>
          <button
            onClick={() => setDisplayMode('table')}
            className={displayMode === 'table' ? styles.modeButtonActive : styles.modeButton}
          >
            <List size={18} />
            <span>テーブル</span>
          </button>
          <button
            onClick={() => setDisplayMode('grid')}
            className={displayMode === 'grid' ? styles.modeButtonActive : styles.modeButton}
          >
            <Grid size={18} />
            <span>グリッド</span>
          </button>
        </div>
        
        <div className={styles.sortButtons}>
          <span className={styles.controlLabel}>ソート:</span>
          <button
            onClick={() => setSortMode('category')}
            className={sortMode === 'category' ? styles.sortButtonActive : styles.sortButton}
          >
            カテゴリ順
          </button>
          <button
            onClick={() => setSortMode('name')}
            className={sortMode === 'name' ? styles.sortButtonActive : styles.sortButton}
          >
            名前順
          </button>
        </div>
      </div>
      
      {/* 予約一覧 */}
      <div className={styles.bookingsList}>
        {groupedByDate.length === 0 ? (
          <div className={styles.emptyState}>
            <p>予約がありません</p>
          </div>
        ) : (
          groupedByDate.map(dateGroup => {
            const dateKey = dateGroup.date.toISOString().split('T')[0];
            const categoryGroups = groupByCategory(dateGroup.items);
            
            return (
              <div key={dateKey} className={styles.dateSection}>
                {/* 日付ヘッダー */}
                <div className={styles.dateHeader}>
                  <span className={styles.dateText}>
                    {formatFullDate(dateGroup.date)}
                  </span>
                  <div className={styles.dateHeaderRight}>
                    <span className={styles.dateCount}>
                      {dateGroup.items.length}件
                    </span>
                    <button
                      onClick={() => handleCancelAll(dateGroup)}
                      className={styles.cancelAllButton}
                    >
                      全てキャンセル
                    </button>
                  </div>
                </div>
                
                {/* グリッドモード */}
                {displayMode === 'grid' && (
                  <>
                    {Object.keys(categoryGroups).map(category => {
                      const items = sortItems(categoryGroups[category]);
                      const isExpanded = isCategoryExpanded(dateKey, category, items.length);
                      
                      return (
                        <div key={category} className={styles.categorySection}>
                          {/* カテゴリヘッダー */}
                          <div
                            className={styles.categoryHeader}
                            onClick={() => toggleCategory(dateKey, category)}
                          >
                            <span className={styles.categoryName}>
                              {category} ({items.length}件)
                            </span>
                            <span className={styles.toggleIcon}>
                              {isExpanded ? '▼' : '▶'}
                            </span>
                          </div>
                          
                          {/* カード一覧 */}
                          {isExpanded && (
                            <div className={styles.cardsGrid}>
                              {items.map(item => (
                                <div key={item.key} className={styles.card}>
                                  {/* 機材画像 */}
                                  <div className={styles.cardImage}>
                                    {item.equipment.imageUrl ? (
                                      <img 
                                        src={item.equipment.imageUrl} 
                                        alt={item.equipment.name}
                                      />
                                    ) : (
                                      <div className={styles.noImage}>
                                        📷
                                      </div>
                                    )}
                                  </div>
                                  
                                  {/* 機材名 */}
                                  <div className={styles.cardName}>
                                    {item.equipment.name}
                                  </div>
                                  
                                  {/* キャンセルボタン */}
                                  <button
                                    onClick={() => handleCancel(item)}
                                    className={styles.cancelButton}
                                  >
                                    キャンセル
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </>
                )}
                
                {/* テーブルモード */}
                {displayMode === 'table' && (
                  <div className={styles.tableContainer}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>カテゴリ</th>
                          <th>機材名</th>
                          <th>操作</th>
                        </tr>
                      </thead>
                      <tbody>
                        {sortMode === 'category' ? (
                          // カテゴリ順
                          Object.keys(categoryGroups).map(category => 
                            sortItems(categoryGroups[category]).map((item, index) => (
                              <tr key={item.key}>
                                <td className={styles.categoryCell}>
                                  {category}
                                </td>
                                <td className={styles.nameCell}>
                                  {item.equipment.name}
                                </td>
                                <td className={styles.actionCell}>
                                  <button
                                    onClick={() => handleCancel(item)}
                                    className={styles.cancelButtonTable}
                                  >
                                    キャンセル
                                  </button>
                                </td>
                              </tr>
                            ))
                          )
                        ) : (
                          // 名前順
                          sortItems(dateGroup.items).map(item => (
                            <tr key={item.key}>
                              <td className={styles.categoryCell}>
                                {item.equipment.mainCategory || item.equipment.category}
                              </td>
                              <td className={styles.nameCell}>
                                {item.equipment.name}
                              </td>
                              <td className={styles.actionCell}>
                                <button
                                  onClick={() => handleCancel(item)}
                                  className={styles.cancelButtonTable}
                                >
                                  キャンセル
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default MyBookingsView;