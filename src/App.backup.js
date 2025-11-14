import React, { useState, useMemo, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Search, X, Download, LogIn, LogOut, Settings, Plus, Edit2, Trash2 } from 'lucide-react';

// ========================================
// カスタムフック: 予約データ管理
// ========================================
const useBookings = () => {
  const [bookings, setBookings] = useState(() => {
    const savedBookings = localStorage.getItem('bookings');
    if (savedBookings) {
      try {
        return JSON.parse(savedBookings);
      } catch (error) {
        console.error('予約データの読み込みエラー:', error);
        return {};
      }
    }
    return {};
  });

  // LocalStorageに保存
  useEffect(() => {
    localStorage.setItem('bookings', JSON.stringify(bookings));
  }, [bookings]);

  // 予約を追加
  const addBooking = (key, username) => {
    setBookings(prev => ({
      ...prev,
      [key]: username
    }));
  };

  // 予約をキャンセル
  const removeBooking = (key) => {
    setBookings(prev => {
      const newBookings = { ...prev };
      delete newBookings[key];
      return newBookings;
    });
  };

  // 予約を取得
  const getBooking = (key) => {
    return bookings[key] || null;
  };

  // 特定機材の予約を全削除
  const removeEquipmentBookings = (equipmentId) => {
    setBookings(prev => {
      const newBookings = { ...prev };
      Object.keys(newBookings).forEach(key => {
        if (key.startsWith(`${equipmentId}-`)) {
          delete newBookings[key];
        }
      });
      return newBookings;
    });
  };

  return {
    bookings,
    addBooking,
    removeBooking,
    getBooking,
    removeEquipmentBookings,
    setBookings // インポート用
  };
};

// ========================================
// カスタムフック: 機材マスター管理
// ========================================
const useEquipment = () => {
  const defaultEquipment = [
    { id: 1, category: 'カメラ系', name: 'CPS α7Ⅲ①', status: 'active' },
    { id: 2, category: 'カメラ系', name: 'CPS α7Ⅲ②《マイク挿し口不良》', status: 'active' },
    { id: 3, category: 'カメラ系', name: 'CPS α7Ⅲ③', status: 'active' },
    { id: 4, category: 'カメラ系', name: 'α7sⅢ①(Ver.3.02アプデ済み)', status: 'active' },
    { id: 5, category: 'カメラ系', name: 'α7sⅢ②(Ver.3.02アプデ済み)', status: 'active' },
    { id: 6, category: 'カメラ系', name: 'FX3-1「ハンドル付き、ガンマイクなし」', status: 'active' },
    { id: 7, category: 'カメラ系', name: 'FX3-2「ハンドル付き、ガンマイクなし」', status: 'active' },
    { id: 8, category: 'カメラ系', name: '制作部レンズ(FE 2.8-5.6 / 28-200)①', status: 'active' },
    { id: 9, category: 'カメラ系', name: '制作部レンズ(FE 2.8-5.6 / 28-200)②', status: 'active' },
    { id: 10, category: 'カメラ系', name: '制作部レンズ(FE 2.8 GMII / 24-70)No.1', status: 'active' },
    { id: 11, category: 'カメラ系', name: '制作部一眼バッテリー①', status: 'active' },
    { id: 12, category: 'カメラ系', name: '制作部一眼バッテリー②', status: 'active' },
    { id: 20, category: '給電系', name: 'USB-C AC1', status: 'active' },
    { id: 21, category: '給電系', name: 'USB-C AC2', status: 'active' },
    { id: 22, category: '給電系', name: 'USB-C AC3', status: 'active' },
    { id: 23, category: '給電系', name: 'Anker Power Bank (20000mAh, 30W)', status: 'active' },
    { id: 30, category: '三脚', name: '制作部カメラ三脚 Libec(大)①', status: 'active' },
    { id: 31, category: '三脚', name: '制作部カメラ三脚 Libec(大)②', status: 'active' },
    { id: 32, category: '三脚', name: '制作部カメラ三脚 Libec(大)③', status: 'active' },
    { id: 40, category: 'マイク', name: '制作部 SONYガンマイク①', status: 'active' },
    { id: 41, category: 'マイク', name: '制作部 SONYガンマイク②', status: 'active' },
    { id: 42, category: 'マイク', name: '制作部 SONYガンマイク③', status: 'active' },
    { id: 50, category: 'メディア', name: '制作部 SD① 256GB 170MB/s', status: 'active' },
    { id: 51, category: 'メディア', name: '制作部 SD② 256GB 170MB/s', status: 'active' },
    { id: 52, category: 'メディア', name: '制作部 SD③ 256GB 200MB/s', status: 'active' },
  ];

  const [equipment, setEquipment] = useState(() => {
    const savedEquipment = localStorage.getItem('equipment');
    if (savedEquipment) {
      try {
        return JSON.parse(savedEquipment);
      } catch (error) {
        console.error('機材データの読み込みエラー:', error);
        localStorage.setItem('equipment', JSON.stringify(defaultEquipment));
        return defaultEquipment;
      }
    }
    localStorage.setItem('equipment', JSON.stringify(defaultEquipment));
    return defaultEquipment;
  });

  // LocalStorageに保存
  useEffect(() => {
    localStorage.setItem('equipment', JSON.stringify(equipment));
  }, [equipment]);

  // 機材を追加または更新
  const saveEquipment = (equipmentData) => {
    const existingIndex = equipment.findIndex(e => e.id === equipmentData.id);
    if (existingIndex >= 0) {
      // 更新
      setEquipment(prev => {
        const newEquipment = [...prev];
        newEquipment[existingIndex] = equipmentData;
        return newEquipment;
      });
    } else {
      // 追加
      setEquipment(prev => [...prev, equipmentData]);
    }
  };

  // 機材を削除
  const deleteEquipment = (id) => {
    setEquipment(prev => prev.filter(e => e.id !== id));
  };

  // 機材のステータスを切り替え
  const toggleEquipmentStatus = (id) => {
    setEquipment(prev => prev.map(e => 
      e.id === id 
        ? { ...e, status: e.status === 'active' ? 'inactive' : 'active' }
        : e
    ));
  };

  return {
    equipment,
    saveEquipment,
    deleteEquipment,
    toggleEquipmentStatus,
    setEquipment // インポート用
  };
};

// ========================================
// メインコンポーネント
// ========================================
const EquipmentBookingSystem = () => {
  // カスタムフック
  const { bookings, addBooking, removeBooking, getBooking, removeEquipmentBookings, setBookings } = useBookings();
  const { equipment, saveEquipment, deleteEquipment, toggleEquipmentStatus, setEquipment } = useEquipment();

  // 状態管理
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedCategory, setSelectedCategory] = useState('すべて');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentUser, setCurrentUser] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showManagementModal, setShowManagementModal] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState(null);
  const [managementCategoryFilter, setManagementCategoryFilter] = useState('すべて');

  // ユーザー情報の復元
  useEffect(() => {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      setCurrentUser(savedUser);
    }
  }, []);

  // ユーティリティ関数
  const getWeekDates = (baseDate) => {
    const dates = [];
    const start = new Date(baseDate);
    const day = start.getDay();
    const diff = day === 0 ? -6 : 1 - day;
    start.setDate(start.getDate() + diff);
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      dates.push(date);
    }
    return dates;
  };

  const getBookingKey = (equipmentId, date) => {
    return `${equipmentId}-${date.toISOString().split('T')[0]}`;
  };

  const formatDate = (date) => {
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  const getDayOfWeek = (date) => {
    const days = ['月', '火', '水', '木', '金', '土', '日'];
    const day = date.getDay();
    return days[day === 0 ? 6 : day - 1];
  };

  const isWeekend = (date) => {
    const day = date.getDay();
    return day === 0 || day === 6;
  };

  // 計算値
  const weekDates = useMemo(() => getWeekDates(currentDate), [currentDate]);

  const categories = useMemo(() => {
    const cats = ['すべて', ...new Set(equipment.map(e => e.category))];
    return cats;
  }, [equipment]);

  const filteredEquipment = useMemo(() => {
    return equipment.filter(item => {
      const categoryMatch = selectedCategory === 'すべて' || item.category === selectedCategory;
      const searchMatch = searchQuery === '' || 
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.category && item.category.toLowerCase().includes(searchQuery.toLowerCase()));
      return categoryMatch && searchMatch;
    });
  }, [equipment, selectedCategory, searchQuery]);

  // イベントハンドラー
  const handleCellClick = (equipmentId, date) => {
    if (!currentUser) {
      setShowLoginModal(true);
      return;
    }
    
    const key = getBookingKey(equipmentId, date);
    const currentBooking = getBooking(key);
    
    if (currentBooking === currentUser) {
      // 自分の予約をキャンセル
      removeBooking(key);
    } else if (!currentBooking) {
      // 新しい予約を追加
      addBooking(key, currentUser);
    } else {
      alert(`この機材は ${currentBooking} さんが予約済みです`);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const username = e.target.username.value.trim();
    if (username) {
      setCurrentUser(username);
      localStorage.setItem('currentUser', username);
      setShowLoginModal(false);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
  };

  const handleAddEquipment = () => {
    setEditingEquipment({
      id: Date.now(),
      category: 'カメラ系',
      name: '',
      status: 'active'
    });
  };

  const handleEditEquipment = (item) => {
    setEditingEquipment({ ...item });
  };

  const handleSaveEquipment = () => {
    if (!editingEquipment.name || !editingEquipment.category) {
      alert('機材名とカテゴリを入力してください');
      return;
    }
    saveEquipment(editingEquipment);
    setEditingEquipment(null);
  };

  const handleDeleteEquipment = (id) => {
    if (window.confirm('この機材を削除してもよろしいですか?\n※予約データも削除されます')) {
      deleteEquipment(id);
      removeEquipmentBookings(id);
    }
  };

  const handleToggleStatus = (id) => {
    toggleEquipmentStatus(id);
  };

  const goToPreviousWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 7);
    setCurrentDate(newDate);
  };

  const goToNextWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 7);
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const exportToCSV = () => {
    const headers = ['機材ID', '機材名', 'カテゴリ', 'ステータス', '日付', '予約者'];
    const rows = [headers];

    equipment.forEach(eq => {
      weekDates.forEach(date => {
        const key = getBookingKey(eq.id, date);
        const booking = getBooking(key);
        if (booking) {
          rows.push([
            eq.id,
            eq.name,
            eq.category,
            eq.status,
            date.toISOString().split('T')[0],
            booking
          ]);
        }
      });
    });

    const csvContent = rows.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `機材予約_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const exportToJSON = () => {
    const data = {
      exportDate: new Date().toISOString(),
      equipment: equipment,
      bookings: bookings
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `機材予約_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  const importFromJSON = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target.result);
          if (data.bookings) {
            setBookings(data.bookings);
          }
          if (data.equipment) {
            setEquipment(data.equipment);
          }
          alert('データをインポートしました');
        } catch (error) {
          alert('ファイルの読み込みに失敗しました');
        }
      };
      reader.readAsText(file);
    }
  };

  // スタイル定義
  const styles = {
    container: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
      padding: '2rem',
    },
    mainContent: {
      maxWidth: '1600px',
      margin: '0 auto',
    },
    header: {
      background: 'white',
      borderRadius: '20px',
      boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
      padding: '2rem',
      marginBottom: '2rem',
    },
    title: {
      fontSize: '2.5rem',
      fontWeight: 'bold',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      marginBottom: '1.5rem',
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
    searchInput: {
      width: '100%',
      padding: '1rem 1rem 1rem 3rem',
      fontSize: '1.1rem',
      border: '2px solid #e5e7eb',
      borderRadius: '12px',
      outline: 'none',
      transition: 'all 0.3s',
    },
    categoryButton: {
      padding: '0.8rem 1.5rem',
      borderRadius: '12px',
      fontWeight: 'bold',
      cursor: 'pointer',
      fontSize: '1rem',
      transition: 'all 0.3s',
      border: '2px solid #e5e7eb',
      background: 'white',
    },
    categoryButtonActive: {
      padding: '0.8rem 1.5rem',
      borderRadius: '12px',
      fontWeight: 'bold',
      cursor: 'pointer',
      fontSize: '1rem',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white',
      border: 'none',
      boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)',
    },
    table: {
      width: '100%',
      borderCollapse: 'separate',
      borderSpacing: 0,
    },
    tableHeader: {
      background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)',
      padding: '1.2rem',
      textAlign: 'left',
      fontWeight: 'bold',
      fontSize: '1.1rem',
      borderBottom: '2px solid #dee2e6',
    },
    tableCell: {
      padding: '1.2rem',
      borderBottom: '1px solid #e9ecef',
      fontSize: '1rem',
    },
    bookingCellEmpty: {
      padding: '1rem',
      borderRadius: '12px',
      border: '2px dashed #d1d5db',
      textAlign: 'center',
      cursor: 'pointer',
      transition: 'all 0.3s',
      fontWeight: '500',
      color: '#6b7280',
    },
    bookingCellMy: {
      padding: '1rem',
      borderRadius: '12px',
      background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      color: 'white',
      textAlign: 'center',
      cursor: 'pointer',
      fontWeight: 'bold',
      boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)',
      transition: 'all 0.3s',
    },
    bookingCellOther: {
      padding: '1rem',
      borderRadius: '12px',
      background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      color: 'white',
      textAlign: 'center',
      fontWeight: 'bold',
      cursor: 'not-allowed',
    },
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
      boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
    },
    input: {
      width: '100%',
      padding: '1rem',
      fontSize: '1.1rem',
      border: '2px solid #e5e7eb',
      borderRadius: '12px',
      outline: 'none',
      marginBottom: '1rem',
    },
    hint: {
      background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
      borderRadius: '20px',
      padding: '1.5rem',
      marginTop: '2rem',
      border: '2px solid #93c5fd',
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.mainContent}>
        {/* ヘッダー */}
        <div style={styles.header}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem'}}>
            <h1 style={styles.title}>機材予約システム</h1>
            
            <div style={{display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap'}}>
              {currentUser ? (
                <>
                  <div style={{padding: '0.8rem 1.5rem', background: '#eff6ff', borderRadius: '12px'}}>
                    <div style={{fontSize: '0.9rem', color: '#6b7280'}}>ログイン中</div>
                    <div style={{fontWeight: 'bold', fontSize: '1.2rem', color: '#1f2937'}}>{currentUser}</div>
                  </div>
                  <button onClick={handleLogout} style={{...styles.buttonSecondary}}>
                    <LogOut size={18} style={{marginRight: '0.5rem'}} />
                    ログアウト
                  </button>
                </>
              ) : (
                <button onClick={() => setShowLoginModal(true)} style={styles.buttonPrimary}>
                  <LogIn size={18} />
                  ログイン
                </button>
              )}
              
              <button onClick={() => setShowManagementModal(true)} style={{...styles.buttonPrimary, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
                <Settings size={18} />
                機材管理
              </button>
              
              <button onClick={exportToCSV} style={{...styles.buttonPrimary, background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'}}>
                <Download size={18} />
                CSV
              </button>
              
              <button onClick={exportToJSON} style={{...styles.buttonPrimary, background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)'}}>
                <Download size={18} />
                JSON
              </button>
            </div>
          </div>
          
          <div style={{position: 'relative', marginBottom: '1.5rem'}}>
            <Search size={24} style={{position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af'}} />
            <input
              type="text"
              placeholder="機材名や予約者名で検索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={styles.searchInput}
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} style={{position: 'absolute', right: '1rem', top: '50%', transform: 'translateY(-50%)', border: 'none', background: 'none', cursor: 'pointer'}}>
                <X size={24} style={{color: '#9ca3af'}} />
              </button>
            )}
          </div>

          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem'}}>
            <div style={{display: 'flex', gap: '0.8rem', flexWrap: 'wrap'}}>
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  style={selectedCategory === category ? styles.categoryButtonActive : styles.categoryButton}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)', borderRadius: '16px', padding: '1rem'}}>
            <button onClick={goToPreviousWeek} style={{border: 'none', background: 'white', borderRadius: '12px', padding: '0.8rem', cursor: 'pointer'}}>
              <ChevronLeft size={28} />
            </button>
            
            <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
              <span style={{fontSize: '1.5rem', fontWeight: 'bold'}}>
                {weekDates[0].getMonth() + 1}月{weekDates[0].getDate()}日 - {weekDates[6].getMonth() + 1}月{weekDates[6].getDate()}日
              </span>
              <button onClick={goToToday} style={{...styles.buttonSecondary, background: 'white'}}>
                今日
              </button>
            </div>

            <button onClick={goToNextWeek} style={{border: 'none', background: 'white', borderRadius: '12px', padding: '0.8rem', cursor: 'pointer'}}>
              <ChevronRight size={28} />
            </button>
          </div>
        </div>

        {/* 予約テーブル */}
        <div style={{background: 'white', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', overflow: 'auto'}}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={{...styles.tableHeader, position: 'sticky', left: 0, background: '#f8f9fa', zIndex: 10, minWidth: '300px'}}>機材名</th>
                {weekDates.map(date => (
                  <th key={date.toISOString()} style={{...styles.tableHeader, textAlign: 'center', minWidth: '130px'}}>
                    <div style={{fontSize: '1.1rem'}}>{formatDate(date)}</div>
                    <div style={{fontSize: '0.9rem', fontWeight: 'normal', color: '#6b7280'}}>({getDayOfWeek(date)})</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredEquipment.map(eq => (
                <tr key={eq.id} style={{transition: 'background 0.3s'}} onMouseEnter={(e) => e.currentTarget.style.background = '#f9fafb'} onMouseLeave={(e) => e.currentTarget.style.background = 'white'}>
                  <td style={{...styles.tableCell, position: 'sticky', left: 0, background: 'white', zIndex: 5, fontWeight: 'bold'}}>
                    {eq.name}
                    {eq.status === 'inactive' && (
                      <span style={{marginLeft: '0.5rem', padding: '0.3rem 0.8rem', background: '#fee2e2', color: '#dc2626', fontSize: '0.8rem', borderRadius: '12px', fontWeight: 'bold'}}>
                        停止中
                      </span>
                    )}
                  </td>
                  {weekDates.map(date => {
                    const key = getBookingKey(eq.id, date);
                    const booking = getBooking(key);
                    const isToday = date.toDateString() === new Date().toDateString();
                    const isDisabled = eq.status === 'inactive';
                    const isMyBooking = booking === currentUser;
                    
                    return (
                      <td
                        key={date.toISOString()}
                        style={{
                          ...styles.tableCell, 
                          background: isToday ? '#eff6ff' : isWeekend(date) ? '#fce7f3' : 'white'
                        }}
                        onClick={() => !isDisabled && handleCellClick(eq.id, date)}
                      >
                        <div style={
                          isDisabled 
                            ? {...styles.bookingCellEmpty, cursor: 'not-allowed', opacity: 0.5}
                            : booking
                              ? isMyBooking
                                ? styles.bookingCellMy
                                : styles.bookingCellOther
                              : styles.bookingCellEmpty
                        }
                        onMouseEnter={(e) => {
                          if (!isDisabled && !booking) {
                            e.currentTarget.style.background = '#dbeafe';
                            e.currentTarget.style.transform = 'scale(1.05)';
                          } else if (!isDisabled && isMyBooking) {
                            e.currentTarget.style.transform = 'scale(1.05)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isDisabled && !booking) {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.transform = 'scale(1)';
                          } else if (!isDisabled && isMyBooking) {
                            e.currentTarget.style.transform = 'scale(1)';
                          }
                        }}>
                          {booking || '予約する'}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredEquipment.length === 0 && (
          <div style={{textAlign: 'center', padding: '4rem', color: '#6b7280', fontSize: '1.2rem'}}>
            該当する機材が見つかりませんでした
          </div>
        )}

        {/* 使い方のヒント */}
        {currentUser && (
          <div style={styles.hint}>
            <div style={{fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '0.8rem'}}>💡 使い方のヒント</div>
            <div style={{fontSize: '1rem', lineHeight: '1.6'}}>
              <span style={{fontWeight: 'bold', color: '#10b981'}}>緑色のセル</span>はあなたの予約です。クリックすると予約をキャンセルできます。<br />
              <span style={{fontWeight: 'bold', color: '#f59e0b'}}>オレンジ色のセル</span>は他の人の予約です。<br />
              <span style={{fontWeight: 'bold', color: '#6b7280'}}>空いているセル</span>をクリックすると、あなたの名前で予約されます。
            </div>
          </div>
        )}
      </div>

      {/* ログインモーダル */}
      {showLoginModal && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <h2 style={{fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>
              ログイン
            </h2>
            <form onSubmit={handleLogin}>
              <input
                type="text"
                name="username"
                placeholder="お名前を入力"
                style={styles.input}
                autoFocus
                required
              />
              <div style={{display: 'flex', gap: '1rem'}}>
                <button type="submit" style={{...styles.buttonPrimary, flex: 1, justifyContent: 'center', fontSize: '1.1rem'}}>
                  ログイン
                </button>
                <button type="button" onClick={() => setShowLoginModal(false)} style={{...styles.buttonSecondary, flex: 1, fontSize: '1.1rem'}}>
                  キャンセル
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 機材管理モーダル */}
      {showManagementModal && (
        <div style={styles.modal}>
          <div style={{...styles.modalContent, maxWidth: '900px', maxHeight: '90vh', overflow: 'auto'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem'}}>
              <h2 style={{fontSize: '2rem', fontWeight: 'bold', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>
                機材マスター管理
              </h2>
              <button onClick={() => setShowManagementModal(false)} style={{border: 'none', background: 'none', cursor: 'pointer'}}>
                <X size={32} />
              </button>
            </div>

            <button onClick={handleAddEquipment} style={{...styles.buttonPrimary, marginBottom: '1.5rem', fontSize: '1.1rem'}}>
              <Plus size={20} />
              新しい機材を追加
            </button>

            <div style={{display: 'flex', gap: '0.8rem', marginBottom: '1.5rem', flexWrap: 'wrap'}}>
              <button
                onClick={() => setManagementCategoryFilter('すべて')}
                style={managementCategoryFilter === 'すべて' ? styles.categoryButtonActive : styles.categoryButton}
              >
                すべて
              </button>
              {categories.filter(c => c !== 'すべて').map(category => (
                <button
                  key={category}
                  onClick={() => setManagementCategoryFilter(category)}
                  style={managementCategoryFilter === category ? styles.categoryButtonActive : styles.categoryButton}
                >
                  {category}
                </button>
              ))}
            </div>

            <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
              {equipment.filter(item => 
                managementCategoryFilter === 'すべて' || item.category === managementCategoryFilter
              ).map(item => (
                <div key={item.id} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.2rem', border: '2px solid #e5e7eb', borderRadius: '12px', transition: 'all 0.3s'}} onMouseEnter={(e) => e.currentTarget.style.background = '#f9fafb'} onMouseLeave={(e) => e.currentTarget.style.background = 'white'}>
                  <div style={{flex: 1}}>
                    <div style={{fontWeight: 'bold', fontSize: '1.1rem', marginBottom: '0.3rem'}}>{item.name}</div>
                    <div style={{color: '#6b7280', display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                      <span style={{padding: '0.3rem 0.8rem', background: '#eff6ff', color: '#2563eb', fontSize: '0.85rem', borderRadius: '8px', fontWeight: 'bold'}}>
                        {item.category}
                      </span>
                      {item.status === 'inactive' && (
                        <span style={{padding: '0.3rem 0.8rem', background: '#fee2e2', color: '#dc2626', fontSize: '0.8rem', borderRadius: '12px', fontWeight: 'bold'}}>
                          レンタル停止中
                        </span>
                      )}
                    </div>
                  </div>
                  <div style={{display: 'flex', gap: '0.5rem'}}>
                    <button onClick={() => handleToggleStatus(item.id)} style={{padding: '0.6rem 1.2rem', borderRadius: '8px', border: 'none', fontWeight: 'bold', cursor: 'pointer', background: item.status === 'active' ? '#fef3c7' : '#d1fae5', color: item.status === 'active' ? '#92400e' : '#065f46'}}>
                      {item.status === 'active' ? '停止する' : '再開する'}
                    </button>
                    <button onClick={() => handleEditEquipment(item)} style={{padding: '0.6rem', border: 'none', background: '#eff6ff', borderRadius: '8px', cursor: 'pointer'}}>
                      <Edit2 size={20} style={{color: '#2563eb'}} />
                    </button>
                    <button onClick={() => handleDeleteEquipment(item.id)} style={{padding: '0.6rem', border: 'none', background: '#fee2e2', borderRadius: '8px', cursor: 'pointer'}}>
                      <Trash2 size={20} style={{color: '#dc2626'}} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 機材編集モーダル */}
      {editingEquipment && (
        <div style={styles.modal}>
          <div style={styles.modalContent}>
            <h3 style={{fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>
              {equipment.find(e => e.id === editingEquipment.id) ? '機材を編集' : '新しい機材を追加'}
            </h3>
            
            <div>
              <label style={{display: 'block', fontWeight: 'bold', marginBottom: '0.5rem'}}>カテゴリ</label>
              <input
                type="text"
                list="category-suggestions"
                value={editingEquipment.category}
                onChange={(e) => setEditingEquipment({...editingEquipment, category: e.target.value})}
                placeholder="例: カメラ系、照明、その他"
                style={styles.input}
              />
              <datalist id="category-suggestions">
                {categories.filter(c => c !== 'すべて').map(cat => (
                  <option key={cat} value={cat} />
                ))}
              </datalist>
              <div style={{fontSize: '0.85rem', color: '#6b7280', marginTop: '-0.5rem', marginBottom: '1rem'}}>
                💡 既存のカテゴリを選ぶか、新しいカテゴリ名を入力できます
              </div>

              <label style={{display: 'block', fontWeight: 'bold', marginBottom: '0.5rem'}}>機材名</label>
              <input
                type="text"
                value={editingEquipment.name}
                onChange={(e) => setEditingEquipment({...editingEquipment, name: e.target.value})}
                placeholder="例: CPS α7Ⅲ①、USB-C AC1"
                style={styles.input}
              />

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
      )}
    </div>
  );
};

export default EquipmentBookingSystem;