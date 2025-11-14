// ファイルパス: src/components/ProjectsView.js
import React, { useState, useMemo } from 'react';
import { Calendar, Plus, Edit, Trash2, Package } from 'lucide-react';
import styles from './ProjectsView.module.css';
import EquipmentCard from './EquipmentCard';

const ProjectsView = ({
  currentUser,
  projects,
  equipment,
  bookings,
  onCreateProject,
  onEditProject,
  onDeleteProject,
  getBookingKey,
  getBooking,
  handleBulkBooking,
  addBooking,
  removeBooking,
}) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const dateInputRef = React.useRef(null);

  // 日付フォーマット
  const formatDate = (date) => {
    if (!date) return '';
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const dayNames = ['日', '月', '火', '水', '木', '金', '土'];
    const dayName = dayNames[date.getDay()];
    return `${month}/${day} (${dayName})`;
  };

  // 選択された案件に含まれる機材をフィルタリング＆ソート
  const filteredEquipment = useMemo(() => {
    if (!selectedProjectId) return [];
    
    const project = projects.find(p => p.id === selectedProjectId);
    if (!project) return [];

    return equipment
      .filter(eq => project.equipmentIds.includes(eq.id))
      .sort((a, b) => {
        // 1. mainCategoryで比較（カテゴリごとにグループ化）
        const categoryA = a.mainCategory || a.category || 'その他';
        const categoryB = b.mainCategory || b.category || 'その他';
        if (categoryA !== categoryB) {
          return categoryA.localeCompare(categoryB, 'ja');
        }
        
        // 2. subCategoryで比較（同じカテゴリ内でサブカテゴリ順）
        const subCategoryA = a.subCategory || '';
        const subCategoryB = b.subCategory || '';
        if (subCategoryA !== subCategoryB) {
          return subCategoryA.localeCompare(subCategoryB, 'ja');
        }
        
        // 3. orderで比較（同じサブカテゴリ内では登録順）
        const orderA = a.order || 0;
        const orderB = b.order || 0;
        if (orderA !== orderB) {
          return orderA - orderB;
        }
        
        // 4. 名前で比較（orderが同じ場合）
        if (a.name !== b.name) {
          return a.name.localeCompare(b.name, 'ja');
        }
        
        // 5. 最後にIDで比較（完全な安定ソート）
        return String(a.id).localeCompare(String(b.id));
      });
  }, [selectedProjectId, projects, equipment]);

  // 予約状況の確認
  const bookingStatus = useMemo(() => {
    const available = [];
    const unavailable = [];

    filteredEquipment.forEach(eq => {
      const key = getBookingKey(eq.id, selectedDate);
      const booking = getBooking(key);
      
      if (!booking || booking.userId === currentUser?.uid) {
        available.push(eq);
      } else {
        unavailable.push({ equipment: eq, booking });
      }
    });

    return { available, unavailable };
  }, [filteredEquipment, selectedDate, currentUser, getBookingKey, getBooking]);

  // カレンダーを開く
  const openCalendar = () => {
    if (dateInputRef.current) {
      dateInputRef.current.showPicker();
    }
  };

  // 前日へ
  const goToPreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    setSelectedDate(newDate);
  };

  // 翌日へ
  const goToNextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    setSelectedDate(newDate);
  };

  // 個別機材のクリック処理
  const handleEquipmentClick = async (equipmentId) => {
    if (!currentUser) {
      alert('ログインしてください');
      return;
    }

    const key = getBookingKey(equipmentId, selectedDate);
    const currentBooking = getBooking(key);

    // すでに自分が予約している場合はキャンセル
    if (currentBooking && currentBooking.userId === currentUser.uid) {
      if (window.confirm('この予約をキャンセルしますか?')) {
        await removeBooking(key);
      }
    } 
    // 予約されていない、または予約可能な場合は予約
    else if (!currentBooking) {
      try {
        await addBooking(key, {
          uid: currentUser.uid,
          displayName: currentUser.displayName || currentUser.email,
          email: currentUser.email
        });
      } catch (error) {
        console.error('予約エラー:', error);
        alert('予約に失敗しました');
      }
    } 
    // 他の人が予約している場合
    else {
      alert(`この機材は ${currentBooking.userName} が予約中です`);
    }
  };

  // 一括予約の実行
  const handleBookAll = () => {
    if (!currentUser) {
      alert('ログインしてください');
      return;
    }

    if (bookingStatus.available.length === 0) {
      alert('予約可能な機材がありません');
      return;
    }

    const message = bookingStatus.unavailable.length > 0
      ? `${bookingStatus.available.length}点を予約します。\n\n予約できない機材 (${bookingStatus.unavailable.length}点):\n${bookingStatus.unavailable.map(u => `- ${u.equipment.name} (${u.booking.userName})`).join('\n')}\n\nよろしいですか？`
      : `${bookingStatus.available.length}点を一括予約します。\nよろしいですか？`;

    if (window.confirm(message)) {
      handleBulkBooking(bookingStatus.available.map(eq => eq.id), selectedDate);
    }
  };

  return (
    <div className={styles.container}>
      {/* 日付選択 */}
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>
        </h3>
        
        <div className={styles.dayNavigator}>
          <button onClick={goToPreviousDay} className={styles.navButton}>
            ←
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
            <span className={styles.dateText}>{formatDate(selectedDate)}</span>
            <Calendar size={20} style={{ color: '#667eea' }} />
          </div>
          
          <button onClick={goToNextDay} className={styles.navButton}>
            →
          </button>
        </div>
      </div>

      {/* 案件選択 */}
      <div className={styles.section}>
        <div className={styles.sectionHeader}>
          <h3 className={styles.sectionTitle}>
          </h3>
          <button onClick={onCreateProject} className={styles.createButton}>
            <Plus size={20} />
            新規案件
          </button>
        </div>

        {projects.length === 0 ? (
          <div className={styles.emptyState}>
            <Package size={48} style={{ color: '#9ca3af' }} />
            <p>案件がまだ登録されていません</p>
            <button onClick={onCreateProject} className={styles.emptyButton}>
              最初の案件を作成
            </button>
          </div>
        ) : (
          <div className={styles.projectList}>
            {projects.map(project => (
              <div
                key={project.id}
                className={`${styles.projectCard} ${selectedProjectId === project.id ? styles.projectCardActive : ''}`}
                onClick={() => setSelectedProjectId(project.id)}
              >
                <div className={styles.projectHeader}>
                  <h4 className={styles.projectName}>{project.name}</h4>
                  <div className={styles.projectActions}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditProject(project);
                      }}
                      className={styles.iconButton}
                      title="編集"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`「${project.name}」を削除しますか？`)) {
                          onDeleteProject(project.id);
                          if (selectedProjectId === project.id) {
                            setSelectedProjectId(null);
                          }
                        }
                      }}
                      className={styles.iconButton}
                      title="削除"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
                <div className={styles.projectInfo}>
                  <span className={styles.equipmentCount}>
                    機材 {project.equipmentIds.length}点
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 機材確認と予約 */}
      {selectedProjectId && (
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            機材確認と予約
          </h3>

          <div className={styles.bookingStatus}>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>予約可能:</span>
              <span className={styles.statusValue} style={{ color: '#10b981' }}>
                {bookingStatus.available.length}点
              </span>
            </div>
            <div className={styles.statusItem}>
              <span className={styles.statusLabel}>予約不可:</span>
              <span className={styles.statusValue} style={{ color: '#f59e0b' }}>
                {bookingStatus.unavailable.length}点
              </span>
            </div>
          </div>

          {filteredEquipment.length > 0 ? (
            <>
              <div className={styles.equipmentGrid}>
                {filteredEquipment.map(eq => {
                  const key = getBookingKey(eq.id, selectedDate);
                  const booking = getBooking(key);
                  const isDisabled = eq.status === 'inactive';

                  return (
                    <EquipmentCard
                      key={eq.id}
                      equipment={eq}
                      booking={booking}
                      currentUser={currentUser}
                      onClick={() => handleEquipmentClick(eq.id)}
                      isDisabled={isDisabled}
                    />
                  );
                })}
              </div>

              {bookingStatus.available.length > 0 && (
                <button
                  onClick={handleBookAll}
                  className={styles.bulkBookButton}
                  disabled={!currentUser}
                >
                  {bookingStatus.unavailable.length > 0
                    ? `予約可能な${bookingStatus.available.length}点を予約する`
                    : `全${bookingStatus.available.length}点を一括予約する`}
                </button>
              )}

              {bookingStatus.unavailable.length > 0 && (
                <div className={styles.unavailableList}>
                  <h4>予約できない機材:</h4>
                  <ul>
                    {bookingStatus.unavailable.map(({ equipment, booking }) => (
                      <li key={equipment.id}>
                        <strong>{equipment.name}</strong> - {booking.userName} が予約中
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div className={styles.emptyState}>
              <p>この案件に機材が登録されていません</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProjectsView;