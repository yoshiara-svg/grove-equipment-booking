// ファイルパス: src/components/EditEquipmentModal.js

import React, { useMemo } from 'react';
import { Upload } from 'lucide-react';
import { initialCategories } from '../categoryConfig';

const EditEquipmentModal = ({
  editingEquipment,
  setEditingEquipment,
  categories,
  handleImageUpload,
  handleImageDelete,
  handleSaveEquipment,
}) => {
  // ✅ 既存の大カテゴリ一覧を取得
  const mainCategories = useMemo(() => {
    return categories.filter(c => c !== 'すべて');
  }, [categories]);

  // ✅ 選択された大カテゴリの小カテゴリ候補を取得
const subCategorySuggestions = useMemo(() => {
  const mainCat = editingEquipment?.mainCategory || editingEquipment?.category;
  
  // ✅ editingEquipment が存在しない場合
  if (!editingEquipment) {
    return [];
  }
  
  // ✅ initialCategories の存在チェック
  if (!initialCategories) {
    console.error('initialCategories が読み込めていません');
    return [];
  }
  
  // ✅ デバッグ用ログ
  console.log('mainCat:', mainCat);
  console.log('initialCategories[mainCat]:', initialCategories[mainCat]);
  
  // ✅ mainCat が initialCategories に存在するか確認
  if (mainCat && typeof initialCategories[mainCat] !== 'undefined') {
    return initialCategories[mainCat].filter(s => s !== 'すべて');
  }
  
  // ✅ 存在しない場合は、その他のデフォルト値を返す
  return ['その他'];
}, [editingEquipment]);
  // ✅ 大カテゴリ変更時に小カテゴリをリセット
  const handleMainCategoryChange = (value) => {
    setEditingEquipment({
      ...editingEquipment,
      mainCategory: value,
      category: value, // 互換性のため
      subCategory: 'すべて' // リセット
    });
  };

  const styles = {
    modal: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      backdropFilter: 'blur(4px)',
    },
    modalContent: {
  background: 'white',
  borderRadius: '20px',
  padding: '2rem',
  width: '90%',
  maxWidth: '500px',
  maxHeight: '90vh',
  overflowY: 'auto',
  boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
  margin: '0 auto', // ✅ 追加: 中央寄せ
},
    input: {
      width: '100%',
      padding: '1rem',
      fontSize: '1.1rem',
      border: '2px solid #e5e7eb',
      borderRadius: '12px',
      outline: 'none',
      marginBottom: '1rem',
      boxSizing: 'border-box',
    },
    buttonPrimary: {
      padding: '0.8rem 1.5rem',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      border: 'none',
      borderRadius: '12px',
      fontWeight: 'bold',
      cursor: 'pointer',
      fontSize: '1rem',
      transition: 'all 0.3s',
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
    },
    buttonSecondary: {
      padding: '0.8rem 1.5rem',
      background: '#f3f4f6',
      color: '#374151',
      border: 'none',
      borderRadius: '12px',
      fontWeight: 'bold',
      cursor: 'pointer',
      fontSize: '1rem',
      transition: 'all 0.3s',
    },
    imagePreview: {
      width: '100%',
      maxWidth: '300px',
      height: 'auto',
      borderRadius: '12px',
    },
  };

  return (
    <div style={styles.modal}>
      <div style={styles.modalContent}>
        <h3 style={{fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>
          {editingEquipment.id > 10000 ? '新しい機材を追加' : '機材を編集'}
        </h3>
        
        <div>
          <label style={{display: 'block', fontWeight: 'bold', marginBottom: '0.5rem'}}>機材の写真</label>
          {editingEquipment.imageUrl && (
  <div style={{marginBottom: '1rem', display: 'flex', justifyContent: 'center'}}>
    <div style={{position: 'relative', display: 'inline-block'}}>
      <img src={editingEquipment.imageUrl} alt="プレビュー" style={styles.imagePreview} />
      <button 
        onClick={handleImageDelete}
        style={{
          position: 'absolute',
          top: '10px',
          right: '10px',
          padding: '0.5rem 1rem',
          background: '#ef4444',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontWeight: 'bold',
          fontSize: '0.9rem',
          boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
        }}
      >
        🗑️ 削除
      </button>
    </div>
  </div>
)}
          <div style={{display: 'flex', gap: '0.5rem', marginBottom: '1rem'}}>
            <label htmlFor="image-upload" style={{...styles.buttonPrimary, display: 'inline-flex', cursor: 'pointer', opacity: editingEquipment.uploadingImage ? 0.6 : 1}}>
              {editingEquipment.uploadingImage ? (
                <>アップロード中...</>
              ) : (
                <>
                  <Upload size={20} />
                  {editingEquipment.imageUrl ? '画像を変更' : '画像をアップロード'}
                </>
              )}
            </label>
          </div>
          <input
            id="image-upload"
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            style={{display: 'none'}}
            disabled={editingEquipment.uploadingImage}
          />
          <div style={{fontSize: '0.85rem', color: '#6b7280', marginBottom: '1rem'}}>
            💡 推奨：5MB以下、JPG/PNG形式（自動圧縮されます）
          </div>

          {/* ✅ 大カテゴリ */}
          <label style={{display: 'block', fontWeight: 'bold', marginBottom: '0.5rem'}}>大カテゴリ</label>
          <input
            type="text"
            list="main-category-suggestions"
            value={editingEquipment.mainCategory || editingEquipment.category || ''}
            onChange={(e) => handleMainCategoryChange(e.target.value)}
            placeholder="例: カメラ系、レンズ、三脚"
            style={styles.input}
          />
          <datalist id="main-category-suggestions">
            {mainCategories.map(cat => (
              <option key={cat} value={cat} />
            ))}
          </datalist>

          {/* ✅ 小カテゴリ */}
          <label style={{display: 'block', fontWeight: 'bold', marginBottom: '0.5rem'}}>小カテゴリ</label>
          <input
  type="text"
  list="sub-category-suggestions"
  value={editingEquipment.subCategory === 'すべて' ? '' : (editingEquipment.subCategory ?? '')}
  onChange={(e) => setEditingEquipment({...editingEquipment, subCategory: e.target.value || 'すべて'})}
  placeholder="例: カメラ本体、リグ、ケージ（空欄の場合は「すべて」）"
  style={styles.input}
/>
          <datalist id="sub-category-suggestions">
            {subCategorySuggestions.map(subCat => (
              <option key={subCat} value={subCat} />
            ))}
          </datalist>

          <label style={{display: 'block', fontWeight: 'bold', marginBottom: '0.5rem'}}>機材名</label>
          <input
            type="text"
            value={editingEquipment.name}
            onChange={(e) => setEditingEquipment({...editingEquipment, name: e.target.value})}
            placeholder="例: CPS α7Ⅲ①、USB-C AC1"
            style={styles.input}
          />

          <label style={{display: 'block', fontWeight: 'bold', marginBottom: '0.5rem', color: '#374151'}}>
            備考
            <span style={{marginLeft: '0.5rem', fontSize: '0.9rem', color: '#9ca3af', fontWeight: 'normal'}}>
              （任意）
            </span>
          </label>
          <textarea
            value={editingEquipment.notes || ''}
            onChange={(e) => {
              if (e.target.value.length <= 200) {
                setEditingEquipment({...editingEquipment, notes: e.target.value});
              }
            }}
            placeholder="マイク挿し口不良、バッテリー残量注意など"
            style={{
              width: '100%',
              padding: '1rem',
              fontSize: '1rem',
              border: '2px solid #e5e7eb',
              borderRadius: '12px',
              outline: 'none',
              resize: 'vertical',
              minHeight: '80px',
              fontFamily: 'inherit',
              boxSizing: 'border-box',
              marginBottom: '0.3rem',
            }}
          />
          <div style={{
            fontSize: '0.85rem',
            color: '#9ca3af',
            textAlign: 'right',
            marginBottom: '1rem',
          }}>
            {(editingEquipment.notes || '').length}/200文字
          </div>

          <div style={{display: 'flex', gap: '1rem'}}>
            <button onClick={handleSaveEquipment} style={{...styles.buttonPrimary, flex: 1, justifyContent: 'center', fontSize: '1.1rem'}}>
              保存
            </button>
            <button onClick={() => setEditingEquipment(null)} style={{...styles.buttonSecondary, flex: 1, fontSize: '1.1rem'}}>
              キャンセル
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditEquipmentModal;