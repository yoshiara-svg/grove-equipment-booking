import React from 'react';
import { Image } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import styles from './EquipmentTable.module.css';

const SortableRow = ({ eq, weekDates, currentUser, getBookingKey, getBooking, handleCellClick, formatDate, getDayOfWeek, isWeekend }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: eq.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    backgroundColor: isDragging ? '#e0f2fe' : 'white',
    position: 'relative',
    zIndex: isDragging ? 1000 : 'auto',
  };

  const classNames = (...classes) => {
    return classes.filter(Boolean).join(' ');
  };

  return (
    <tr ref={setNodeRef} style={style}>
      <td className={classNames(styles.tableCell, styles.stickyCell)}>
        <div className={styles.equipmentNameCell}>
          <div
            {...attributes}
            {...listeners}
            style={{
              cursor: 'grab',
              display: 'flex',
              alignItems: 'center',
              padding: '4px',
              marginRight: '8px',
            }}
          >
            <span style={{ fontSize: '20px', color: '#9ca3af' }}>☰</span>
          </div>
          {eq.imageUrl ? (
            <img src={eq.imageUrl} alt={eq.name} className={styles.equipmentImage} />
          ) : (
            <div className={styles.imagePlaceholder}>
              <Image size={24} />
            </div>
          )}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', flex: 1 }}>
            <span>{eq.name}</span>
            {eq.notes && (
              <div className={styles.equipmentNotes}>
                ⚠️ {eq.notes.length > 30 ? eq.notes.slice(0, 30) + '...' : eq.notes}
              </div>
            )}
          </div>
          {eq.status === 'inactive' && (
            <span className={styles.statusInactive}>
              停止中
            </span>
          )}
        </div>
      </td>
      {weekDates.map(date => {
        const key = getBookingKey(eq.id, date);
        const booking = getBooking(key);
        const today = new Date();
        const isToday = date.getFullYear() === today.getFullYear() &&
                        date.getMonth() === today.getMonth() &&
                        date.getDate() === today.getDate();
        const isDisabled = eq.status === 'inactive';
        const isMyBooking = booking?.userId === currentUser?.uid;
        const cellDynamicClass = isToday ? styles.isToday : isWeekend(date) ? styles.isWeekend : '';
        
        const getBookingDivClass = () => {
          if (isDisabled) return styles.disabled;
          if (booking) {
            return isMyBooking ? styles.myBooking : styles.otherBooking;
          }
          return styles.empty;
        };
        
        return (
          <td
            key={date.toISOString()}
            className={classNames(styles.tableCell, cellDynamicClass)}
            onClick={(e) => {
              console.log('🖱️ セルクリック！', { equipmentId: eq.id, date: date.toISOString(), isDisabled });
              if (!isDisabled) {
                console.log('✅ handleCellClickを呼び出します');
                handleCellClick(eq.id, date);
              } else {
                console.log('❌ 無効なセルです');
              }
            }}
          >
            <div className={getBookingDivClass()}>
              {booking ? (booking.userName || '予約済み') : '予約'}
            </div>
          </td>
        );
      })}
    </tr>
  );
};

const EquipmentTable = ({
  filteredEquipment,
  weekDates,
  currentUser,
  getBookingKey,
  getBooking,
  handleCellClick,
  formatDate,
  getDayOfWeek,
  isWeekend,
  onDragEnd,
  selectedMainCategory,
  mainCategories,
}) => {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const classNames = (...classes) => {
    return classes.filter(Boolean).join(' ');
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      onDragEnd({ sourceId: active.id, destinationId: over.id });
    }
  };

  const groupedEquipment = selectedMainCategory === 'すべて'
  ? mainCategories.filter(cat => cat !== 'すべて').map(category => ({
      category,
      items: filteredEquipment.filter(eq => (eq.mainCategory || eq.category) === category),
    })).filter(group => group.items.length > 0)
  : [{ category: selectedMainCategory, items: filteredEquipment }];

  return (
  <div className={styles.tableWrapper}>
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={filteredEquipment.map(eq => eq.id)}
        strategy={verticalListSortingStrategy}
      >
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={classNames(styles.tableHeader, styles.stickyHeader)}>機材名</th>
              {weekDates.map(date => (
                <th 
  key={date.toISOString()} 
  className={classNames(
    styles.tableHeader, 
    styles.headerCenter,
    isWeekend(date) ? styles.headerWeekend : null
  )}
>
  <div className={styles.headerDate}>{formatDate(date)}</div>
  <div className={styles.headerDay}>({getDayOfWeek(date)})</div>
</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {groupedEquipment.map((group, groupIndex) => (
              <React.Fragment key={group.category}>
                {group.items.map(eq => (
                  <SortableRow
                    key={eq.id}
                    eq={eq}
                    weekDates={weekDates}
                    currentUser={currentUser}
                    getBookingKey={getBookingKey}
                    getBooking={getBooking}
                    handleCellClick={handleCellClick}
                    formatDate={formatDate}
                    getDayOfWeek={getDayOfWeek}
                    isWeekend={isWeekend}
                  />
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </SortableContext>
    </DndContext>
  </div>
);
};

export default EquipmentTable;