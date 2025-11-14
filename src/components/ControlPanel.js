// ファイルパス: src/components/ControlPanel.js

import React from 'react';
import { ChevronLeft, ChevronRight, Search, X, Calendar } from 'lucide-react';
import styles from './ControlPanel.module.css';

const ControlPanel = ({
  searchQuery,
  setSearchQuery,
  mainCategories,
  selectedMainCategory,
  setSelectedMainCategory,
  subCategories,
  selectedSubCategory,
  setSelectedSubCategory,
  goToPreviousWeek,
  goToNextWeek,
  goToToday,
  weekDates,
  viewMode,
  setViewMode,
  selectedDate,
  setSelectedDate,
  goToPreviousDay,
  goToNextDay,
}) => {
  
  const dateInputRef = React.useRef(null);
  
  const formatDate = (date) => {
    if (!date) return '';
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  const formatFullDate = (date) => {
    if (!date) return '';
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const dayNames = ['日', '月', '火', '水', '木', '金', '土'];
    const dayName = dayNames[date.getDay()];
    return `${year}年${month}月${day}日（${dayName}）`;
  };

  const handleMainCategoryChange = (category) => {
    setSelectedMainCategory(category);
    setSelectedSubCategory('すべて');
  };

  const openCalendar = () => {
    if (dateInputRef.current) {
      dateInputRef.current.showPicker();
    }
  };

  return (
    <div className={styles.controlPanel}>
      {/* 1. タブ（最初に選ぶ） */}
      <div className={styles.viewModeTabs}>
  <button
    onClick={() => setViewMode('day')}
    className={viewMode === 'day' ? styles.tabActive : styles.tab}
  >
    指定日予約
  </button>
  <button
    onClick={() => setViewMode('week')}
    className={viewMode === 'week' ? styles.tabActive : styles.tab}
  >
    カレンダー予約
  </button>
  <button
 onClick={() => setViewMode('projects')}  // ← 'projects'に変更
 className={viewMode === 'projects' ? styles.tabActive : styles.tab}  // ← 'projects'に変更
>
 案件予約
</button>
<button
 onClick={() => setViewMode('my-bookings')}
 className={viewMode === 'my-bookings' ? styles.tabActive : styles.tab}
>
 マイ予約
</button>
</div>

      {/* 2. 日付ナビゲーション */}
      {viewMode === 'week' && (
        <div className={styles.weekNavigator}>
          <button onClick={goToPreviousWeek} className={styles.navButton}>
            <ChevronLeft size={28} />
          </button>
          
          <div className={styles.dateDisplay}>
            <span className={styles.dateRange}>
              {weekDates.length > 0 && `${formatDate(weekDates[0])} - ${formatDate(weekDates[6])}`}
            </span>
            <button onClick={goToToday} className={styles.todayButton}>
              今日
            </button>
          </div>

          <button onClick={goToNextWeek} className={styles.navButton}>
            <ChevronRight size={28} />
          </button>
        </div>
      )}

      {viewMode === 'day' && (
        <div className={styles.dayNavigator}>
          <button onClick={goToPreviousDay} className={styles.navButton}>
            <ChevronLeft size={24} />
          </button>
          
          <div className={styles.dateInfo} onClick={openCalendar}>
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
              <span className={styles.dateText}>
                {formatDate(selectedDate)} ({['日', '月', '火', '水', '木', '金', '土'][selectedDate.getDay()]})
              </span>
              <Calendar 
                size={20} 
                style={{ color: '#667eea' }}
              />
            </div>
          </div>
          
          <button onClick={goToNextDay} className={styles.navButton}>
            <ChevronRight size={24} />
          </button>
        </div>
      )}

      {/* 3. 検索バー */}
      {viewMode !== 'my-bookings' && viewMode !== 'projects' && (
        <div className={styles.searchWrapper}>
          <Search size={24} className={styles.searchIcon} />
          <input
            type="text"
            placeholder="機材名やカテゴリで検索..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={styles.searchInput}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className={styles.clearButton}>
              <X size={24} />
            </button>
          )}
        </div>
      )}

      {/* 4. カテゴリフィルター（ドロップダウン） */}
{viewMode !== 'my-bookings' && viewMode !== 'projects' && (
  <div className={styles.filtersContainer}>
    <div className={styles.categorySection}>
      <div className={styles.categoryLabel}>大カテゴリ</div>
      <select
        value={selectedMainCategory}
        onChange={(e) => handleMainCategoryChange(e.target.value)}
        className={styles.categorySelect}
      >
        {mainCategories.map(category => (
          <option key={category} value={category}>
            {category}
          </option>
        ))}
      </select>
    </div>

    {selectedMainCategory !== 'すべて' && subCategories.length > 1 && (
      <div className={styles.categorySection}>
        <div className={styles.categoryLabel}>小カテゴリ</div>
        <select
          value={selectedSubCategory}
          onChange={(e) => setSelectedSubCategory(e.target.value)}
          className={styles.categorySelect}
        >
          {subCategories.map(subCat => (
            <option key={subCat} value={subCat}>
              {subCat}
            </option>
          ))}
        </select>
      </div>
    )}
  </div>
)}
    </div>
  );
};

export default ControlPanel;