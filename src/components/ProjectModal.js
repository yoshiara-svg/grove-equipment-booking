// ファイルパス: src/components/ProjectModal.js
import React, { useState, useEffect } from 'react';
import { X, Save, Search } from 'lucide-react';
import styles from './ProjectModal.module.css';

const ProjectModal = ({
  project,
  equipment,
  onSave,
  onClose,
}) => {
  const [name, setName] = useState('');
  const [selectedEquipmentIds, setSelectedEquipmentIds] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (project) {
      setName(project.name || '');
      setSelectedEquipmentIds(project.equipmentIds || []);
    }
  }, [project]);

  // 検索フィルター
  const filteredEquipment = equipment.filter(eq => 
    eq.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (eq.mainCategory || eq.category || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  // カテゴリ別にグループ化
  const groupedEquipment = filteredEquipment.reduce((acc, eq) => {
    const category = eq.mainCategory || eq.category || 'その他';
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(eq);
    return acc;
  }, {});

  // 機材の選択/解除
  const toggleEquipment = (equipmentId) => {
    setSelectedEquipmentIds(prev => 
      prev.includes(equipmentId)
        ? prev.filter(id => id !== equipmentId)
        : [...prev, equipmentId]
    );
  };

  // カテゴリ全選択/解除
  const toggleCategory = (category) => {
    const categoryEquipmentIds = groupedEquipment[category].map(eq => eq.id);
    const allSelected = categoryEquipmentIds.every(id => selectedEquipmentIds.includes(id));

    if (allSelected) {
      // 全て選択済み → 全て解除
      setSelectedEquipmentIds(prev => prev.filter(id => !categoryEquipmentIds.includes(id)));
    } else {
      // 一部または未選択 → 全て選択
      const newIds = [...selectedEquipmentIds];
      categoryEquipmentIds.forEach(id => {
        if (!newIds.includes(id)) {
          newIds.push(id);
        }
      });
      setSelectedEquipmentIds(newIds);
    }
  };

  // 保存
  const handleSave = () => {
    if (!name.trim()) {
      alert('案件名を入力してください');
      return;
    }

    if (selectedEquipmentIds.length === 0) {
      alert('少なくとも1つの機材を選択してください');
      return;
    }

    const projectData = {
      id: project?.id || `project-${Date.now()}`,
      name: name.trim(),
      equipmentIds: selectedEquipmentIds,
      createdAt: project?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: project?.createdBy || 'user',
    };

    onSave(projectData);
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>
            {project ? '案件を編集' : '新規案件を作成'}
          </h2>
          <button onClick={onClose} className={styles.closeButton}>
            <X size={24} />
          </button>
        </div>

        <div className={styles.content}>
          {/* 案件名 */}
          <div className={styles.formGroup}>
            <label className={styles.label}>案件名 *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="例: AのYouTube撮影"
              className={styles.input}
              maxLength={50}
            />
            <div className={styles.charCount}>
              {name.length} / 50
            </div>
          </div>

          {/* 機材選択 */}
          <div className={styles.formGroup}>
            <div className={styles.labelRow}>
              <label className={styles.label}>
                機材を選択 * ({selectedEquipmentIds.length}点選択中)
              </label>
              <div className={styles.searchWrapper}>
                <Search size={16} className={styles.searchIcon} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="機材を検索..."
                  className={styles.searchInput}
                />
              </div>
            </div>

            <div className={styles.equipmentList}>
              {Object.keys(groupedEquipment).map(category => {
                const categoryEquipment = groupedEquipment[category];
                const allSelected = categoryEquipment.every(eq => 
                  selectedEquipmentIds.includes(eq.id)
                );
                const someSelected = categoryEquipment.some(eq => 
                  selectedEquipmentIds.includes(eq.id)
                );

                return (
                  <div key={category} className={styles.categoryGroup}>
                    <div 
                      className={styles.categoryHeader}
                      onClick={() => toggleCategory(category)}
                    >
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={() => {}}
                        className={styles.checkbox}
                        style={{
                          opacity: someSelected && !allSelected ? 0.5 : 1
                        }}
                      />
                      <span className={styles.categoryName}>{category}</span>
                      <span className={styles.categoryCount}>
                        {categoryEquipment.length}点
                      </span>
                    </div>

                    <div className={styles.equipmentItems}>
                      {categoryEquipment.map(eq => (
                        <div
                          key={eq.id}
                          className={`${styles.equipmentItem} ${
                            selectedEquipmentIds.includes(eq.id) ? styles.equipmentItemSelected : ''
                          }`}
                          onClick={() => toggleEquipment(eq.id)}
                        >
                          <input
                            type="checkbox"
                            checked={selectedEquipmentIds.includes(eq.id)}
                            onChange={() => {}}
                            className={styles.checkbox}
                          />
                          {eq.imageUrl && (
                            <img
                              src={eq.imageUrl}
                              alt={eq.name}
                              className={styles.equipmentImage}
                            />
                          )}
                          <span className={styles.equipmentName}>{eq.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <button onClick={onClose} className={styles.cancelButton}>
            キャンセル
          </button>
          <button onClick={handleSave} className={styles.saveButton}>
            <Save size={20} />
            保存
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectModal;