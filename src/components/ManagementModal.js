// ファイルパス: src/components/ManagementModal.js
import React from 'react';
import { X, Plus, Edit2, Trash2, Image } from 'lucide-react';
import styles from './ManagementModal.module.css'; // ★ CSSモジュールをインポート

const ManagementModal = ({
  setShowManagementModal,
  equipment,
  categories,
  managementCategoryFilter,
  setManagementCategoryFilter,
  handleAddEquipment,
  handleToggleStatus,
  handleEditEquipment,
  handleDeleteEquipment,
}) => {
  // クラス名を動的に結合するためのヘルパー関数
  const classNames = (...classes) => {
    return classes.filter(Boolean).join(' ');
  }
  
  return (
    <div className={styles.modal}>
      <div className={styles.modalContent}>
        <div className={styles.header}>
          <h2 className={styles.title}>
            機材マスター管理
          </h2>
          <button onClick={() => setShowManagementModal(false)} className={styles.closeButton}>
            <X size={32} />
          </button>
        </div>
        
        <button onClick={handleAddEquipment} className={styles.addButton}>
          <Plus size={20} />
          新しい機材を追加
        </button>
        
        <div className={styles.categoryFilters}>
          <button
            onClick={() => setManagementCategoryFilter('すべて')}
            className={managementCategoryFilter === 'すべて' ? styles.categoryButtonActive : styles.categoryButton}
          >
            すべて
          </button>
          {categories.filter(c => c !== 'すべて').map(category => (
            <button
              key={category}
              onClick={() => setManagementCategoryFilter(category)}
              className={managementCategoryFilter === category ? styles.categoryButtonActive : styles.categoryButton}
            >
              {category}
            </button>
          ))}
        </div>
        
        <div className={styles.equipmentList}>
          {equipment.filter(item => 
            managementCategoryFilter === 'すべて' || item.category === managementCategoryFilter
          ).map(item => (
            <div key={item.id} className={styles.equipmentItem}>
              <div className={styles.equipmentInfo}>
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} className={styles.equipmentImage} />
                ) : (
                  <div className={styles.imagePlaceholder}>
                    <Image size={28} />
                  </div>
                )}
                
                <div className={styles.equipmentTextInfo}>
                  <div className={styles.equipmentName}>{item.name}</div>
                  
                  {/* 【改善】小カテゴリと備考をコンパクトに表示 */}
                  <div className={styles.equipmentDetails}>
                    {/* カテゴリ表示（mainCategory > subCategory） */}
                    <span className={styles.categoryTag}>
                      {item.mainCategory || item.category}
                      {item.subCategory && (
                        <span className={styles.subCategory}> &gt; {item.subCategory}</span>
                      )}
                    </span>
                    
                    {/* 備考表示 */}
                    {item.notes && (
                      <>
                        <span className={styles.separator}>|</span>
                        <span className={styles.notesText}>備考: {item.notes}</span>
                      </>
                    )}
                    
                    {/* レンタル停止中タグ */}
                    {item.status === 'inactive' && (
                      <span className={styles.statusTag}>
                        レンタル停止中
                      </span>
                    )}
                  </div>
                </div>
              </div>
              
              <div className={styles.actionButtons}>
                <button 
                  onClick={() => handleToggleStatus(item.id)} 
                  className={classNames(styles.statusToggleButton, item.status === 'active' ? styles.statusActive : styles.statusInactive)}
                >
                  {item.status === 'active' ? '停止する' : '再開する'}
                </button>
                <button onClick={() => handleEditEquipment(item)} className={styles.editButton}>
                  <Edit2 size={20} />
                </button>
                <button onClick={() => handleDeleteEquipment(item.id)} className={styles.deleteButton}>
                  <Trash2 size={20} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ManagementModal;
