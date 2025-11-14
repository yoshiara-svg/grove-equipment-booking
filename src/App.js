import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { database } from './firebase-config';
import { ref, set, onValue, remove, runTransaction } from 'firebase/database';
import { getAuth, signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged } from 'firebase/auth';
import { getStorage, ref as storageRef, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import Header from './components/Header';
import ControlPanel from './components/ControlPanel';
import EquipmentTable from './components/EquipmentTable';
import ManagementModal from './components/ManagementModal';
import EditEquipmentModal from './components/EditEquipmentModal';
import EquipmentCard from './components/EquipmentCard';
import { initialCategories } from './categoryConfig';
import MyBookingsView from './components/MyBookingsView';
import ProjectsView from './components/ProjectsView';
import ProjectModal from './components/ProjectModal';

const useAuth = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const auth = getAuth();
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setCurrentUser({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL
        });
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [auth]);
  
  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    
    provider.setCustomParameters({
      hd: 'grove.tokyo'
    });
    
    try {
      const result = await signInWithPopup(auth, provider);
      
      const email = result.user.email;
      const allowedDomain = 'grove.tokyo';
      
      if (!email.endsWith('@' + allowedDomain)) {
        await signOut(auth);
        alert(`社内アカウント（@${allowedDomain}）でログインしてください。\n\n使用されたアカウント: ${email}`);
        return;
      }
      
      setTimeout(() => {
        window.location.reload();
      }, 500);
    } catch (error) {
      console.error('ログインエラー:', error);
      
      if (error.code === 'auth/popup-closed-by-user') {
        return;
      } else if (error.code === 'auth/cancelled-popup-request') {
        return;
      } else {
        alert('ログインに失敗しました。もう一度お試しください。');
      }
    }
  };
  
  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('ログアウトエラー:', error);
    }
  };
  
  return { currentUser, loading, loginWithGoogle, logout };
};

const useBookings = (currentUser) => {
  const [bookings, setBookings] = useState({});
  
  useEffect(() => {
    if (!currentUser) {
      console.log('⚠️ ログインしていないため、Firebaseリスナーをスキップ');
      setBookings({});
      return;
    }
    
    console.log('🔵 Firebaseリスナー開始');
    const bookingsRef = ref(database, 'bookings');
    const unsubscribe = onValue(
      bookingsRef,
      (snapshot) => {
        const data = snapshot.val();
        console.log('🔵 Firebaseからデータ受信:', data);
        console.log('🔵 データのキー数:', Object.keys(data || {}).length);
        setBookings(data || {});
      },
      (error) => {
        console.error('❌ Firebase読み込みエラー:', error);
        console.error('❌ エラーコード:', error.code);
        console.error('❌ エラーメッセージ:', error.message);
      }
    );
    return () => {
      console.log('🔵 Firebaseリスナー解除');
      unsubscribe();
    };
  }, [currentUser]);
  
  const addBooking = async (key, userInfo) => {
    console.log('💾 addBooking開始', { key, userInfo });
    const bookingRef = ref(database, `bookings/${key}`);
    
    try {
      await runTransaction(bookingRef, (currentValue) => {
        console.log('🔄 Transaction実行中', { currentValue });
        if (currentValue === null) {
          const newBooking = {
            userId: userInfo.uid,
            userName: userInfo.displayName || userInfo.email,
            userEmail: userInfo.email,
            timestamp: new Date().toISOString()
          };
          console.log('✅ 新規予約データを返します', newBooking);
          return newBooking;
        } else {
          console.log('⚠️ 既に予約が存在します');
          return currentValue;
        }
      });
      console.log('🎉 Transaction完了！');
    } catch (error) {
      console.error('❌ 予約エラー:', error);
      alert('予約に失敗しました。もう一度お試しください。');
    }
  };
  
  const removeBooking = async (key) => {
    const bookingRef = ref(database, `bookings/${key}`);
    try {
      await remove(bookingRef);
    } catch (error) {
      console.error('キャンセルエラー:', error);
      alert('キャンセルに失敗しました。');
    }
  };
  
  const getBooking = useCallback((key) => {
    return bookings[key] || null;
  }, [bookings]);
  
  const removeEquipmentBookings = async (equipmentId) => {
    const bookingsToDelete = Object.keys(bookings).filter(key => 
      key.startsWith(`${equipmentId}-`)
    );
    
    try {
      await Promise.all(
        bookingsToDelete.map(key => remove(ref(database, `bookings/${key}`)))
      );
    } catch (error) {
      console.error('予約削除エラー:', error);
    }
  };
  
  return {
    bookings,
    addBooking,
    removeBooking,
    getBooking,
    removeEquipmentBookings
  };
};

const defaultEquipment = [
  { id: 1, category: 'カメラ系', name: 'CPS α7Ⅲ①', status: 'active', imageUrl: null, imagePath: null, order: 0 },
  { id: 2, category: 'カメラ系', name: 'CPS α7Ⅲ②《マイク挿し口不良》', status: 'active', imageUrl: null, imagePath: null, order: 1 },
  { id: 3, category: 'カメラ系', name: 'CPS α7Ⅲ③', status: 'active', imageUrl: null, imagePath: null, order: 2 },
  { id: 4, category: 'カメラ系', name: 'α7sⅢ①(Ver.3.02アプデ済み)', status: 'active', imageUrl: null, imagePath: null, order: 3 },
  { id: 5, category: 'カメラ系', name: 'α7sⅢ②(Ver.3.02アプデ済み)', status: 'active', imageUrl: null, imagePath: null, order: 4 },
  { id: 6, category: 'カメラ系', name: 'FX3-1「ハンドル付き、ガンマイクなし」', status: 'active', imageUrl: null, imagePath: null, order: 5 },
  { id: 7, category: 'カメラ系', name: 'FX3-2「ハンドル付き、ガンマイクなし」', status: 'active', imageUrl: null, imagePath: null, order: 6 },
  { id: 8, category: 'カメラ系', name: '制作部レンズ(FE 2.8-5.6 / 28-200)①', status: 'active', imageUrl: null, imagePath: null, order: 7 },
  { id: 9, category: 'カメラ系', name: '制作部レンズ(FE 2.8-5.6 / 28-200)②', status: 'active', imageUrl: null, imagePath: null, order: 8 },
  { id: 10, category: 'カメラ系', name: '制作部レンズ(FE 2.8 GMII / 24-70)No.1', status: 'active', imageUrl: null, imagePath: null, order: 9 },
  { id: 11, category: 'カメラ系', name: '制作部一眼バッテリー①', status: 'active', imageUrl: null, imagePath: null, order: 10 },
  { id: 12, category: 'カメラ系', name: '制作部一眼バッテリー②', status: 'active', imageUrl: null, imagePath: null, order: 11 },
  { id: 20, category: '給電系', name: 'USB-C AC1', status: 'active', imageUrl: null, imagePath: null, order: 12 },
  { id: 21, category: '給電系', name: 'USB-C AC2', status: 'active', imageUrl: null, imagePath: null, order: 13 },
  { id: 22, category: '給電系', name: 'USB-C AC3', status: 'active', imageUrl: null, imagePath: null, order: 14 },
  { id: 23, category: '給電系', name: 'Anker Power Bank (20000mAh, 30W)', status: 'active', imageUrl: null, imagePath: null, order: 15 },
  { id: 30, category: '三脚', name: '制作部カメラ三脚 Libec(大)①', status: 'active', imageUrl: null, imagePath: null, order: 16 },
  { id: 31, category: '三脚', name: '制作部カメラ三脚 Libec(大)②', status: 'active', imageUrl: null, imagePath: null, order: 17 },
  { id: 32, category: '三脚', name: '制作部カメラ三脚 Libec(大)③', status: 'active', imageUrl: null, imagePath: null, order: 18 },
  { id: 40, category: 'マイク', name: '制作部 SONYガンマイク①', status: 'active', imageUrl: null, imagePath: null, order: 19 },
  { id: 41, category: 'マイク', name: '制作部 SONYガンマイク②', status: 'active', imageUrl: null, imagePath: null, order: 20 },
  { id: 42, category: 'マイク', name: '制作部 SONYガンマイク③', status: 'active', imageUrl: null, imagePath: null, order: 21 },
  { id: 50, category: 'メディア', name: '制作部 SD① 256GB 170MB/s', status: 'active', imageUrl: null, imagePath: null, order: 22 },
  { id: 51, category: 'メディア', name: '制作部 SD② 256GB 170MB/s', status: 'active', imageUrl: null, imagePath: null, order: 23 },
  { id: 52, category: 'メディア', name: '制作部 SD③ 256GB 200MB/s', status: 'active', imageUrl: null, imagePath: null, order: 24 },
];

const useEquipment = () => {
  const [equipment, setEquipment] = useState([]);
  const [isInitialized, setIsInitialized] = useState(false);
  
  useEffect(() => {
    const equipmentRef = ref(database, 'equipment');
    const unsubscribe = onValue(equipmentRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const migratedData = data.map(eq => {
          if (!eq.mainCategory && eq.category) {
            return {
              ...eq,
              mainCategory: eq.category,
              subCategory: 'すべて',
            };
          }
          return eq;
        });
        setEquipment(migratedData);
        setIsInitialized(true);
      } else if (!isInitialized) {
        const migratedDefault = defaultEquipment.map(eq => ({
          ...eq,
          mainCategory: eq.category,
          subCategory: 'すべて',
        }));
        set(equipmentRef, migratedDefault);
        setEquipment(migratedDefault);
        setIsInitialized(true);
      }
    });
    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  const saveEquipment = async (equipmentData) => {
    const newEquipmentList = equipment ? [...equipment] : [];
    const existingIndex = newEquipmentList.findIndex(e => e.id === equipmentData.id);
    
    if (existingIndex >= 0) {
      newEquipmentList[existingIndex] = equipmentData;
    } else {
      newEquipmentList.push(equipmentData);
    }
    
    try {
      await set(ref(database, 'equipment'), newEquipmentList);
    } catch (error) {
      console.error('機材保存エラー:', error);
      alert('機材の保存に失敗しました。');
    }
  };
  
  const deleteEquipment = async (id) => {
    const newEquipment = equipment.filter(e => e.id !== id);
    try {
      await set(ref(database, 'equipment'), newEquipment);
    } catch (error) {
      console.error('機材削除エラー:', error);
      alert('機材の削除に失敗しました。');
    }
  };
  
  const toggleEquipmentStatus = async (id) => {
    const newEquipment = equipment.map(e => 
      e.id === id 
        ? { ...e, status: e.status === 'active' ? 'inactive' : 'active' }
        : e
    );
    try {
      await set(ref(database, 'equipment'), newEquipment);
    } catch (error) {
      console.error('ステータス更新エラー:', error);
      alert('ステータスの更新に失敗しました。');
    }
  };
  
  return {
    equipment,
    saveEquipment,
    deleteEquipment,
    toggleEquipmentStatus
  };
};

const useProjects = () => {
  const [projects, setProjects] = useState([]);
  
  useEffect(() => {
    const projectsRef = ref(database, 'projects');
    const unsubscribe = onValue(projectsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        // オブジェクト形式を配列に変換
        const projectsArray = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        }));
        setProjects(projectsArray);
      } else {
        setProjects([]);
      }
    });
    return () => unsubscribe();
  }, []);
  
  const saveProject = async (projectData) => {
    try {
      await set(ref(database, `projects/${projectData.id}`), projectData);
    } catch (error) {
      console.error('案件保存エラー:', error);
      alert('案件の保存に失敗しました。');
    }
  };
  
  const deleteProject = async (projectId) => {
    try {
      await remove(ref(database, `projects/${projectId}`));
    } catch (error) {
      console.error('案件削除エラー:', error);
      alert('案件の削除に失敗しました。');
    }
  };
  
  return {
    projects,
    saveProject,
    deleteProject
  };
};

const App = () => {
  const { currentUser, loading, loginWithGoogle, logout } = useAuth();
  const { bookings, addBooking, removeBooking, getBooking, removeEquipmentBookings } = useBookings(currentUser);
  const { equipment, saveEquipment, deleteEquipment, toggleEquipmentStatus } = useEquipment();
  const { projects, saveProject, deleteProject } = useProjects(); 
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedMainCategory, setSelectedMainCategory] = useState('すべて');
  const [selectedSubCategory, setSelectedSubCategory] = useState('すべて');
  const [searchQuery, setSearchQuery] = useState('');
  const [showManagementModal, setShowManagementModal] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState(null);
  const [managementCategoryFilter, setManagementCategoryFilter] = useState('すべて');
  const [viewMode, setViewMode] = useState('day'); // デフォルトを指定日予約に
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // 今日から7日間を取得
  const getWeekDates = (baseDate) => {
    const dates = [];
    const start = new Date(baseDate);
    start.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < 7; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      dates.push(date);
    }
    return dates;
  };
  
  const getBookingKey = useCallback((equipmentId, date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${equipmentId}-${year}-${month}-${day}`;
  }, []);
  
  const formatDate = useCallback((date) => {
    return `${date.getMonth() + 1}/${date.getDate()}`;
  }, []);
  
  const getDayOfWeek = useCallback((date) => {
    const days = ['月', '火', '水', '木', '金', '土', '日'];
    const day = date.getDay();
    return days[day === 0 ? 6 : day - 1];
  }, []);
  
  const isWeekend = useCallback((date) => {
    const day = date.getDay();
    return day === 0 || day === 6;
  }, []);
  
  const weekDates = useMemo(() => getWeekDates(currentDate), [currentDate]);
  
  const mainCategories = useMemo(() => {
    const cats = ['すべて', ...new Set(equipment.map(e => e.mainCategory || e.category).filter(Boolean))];
    return cats;
  }, [equipment]);

  const subCategories = useMemo(() => {
    if (selectedMainCategory === 'すべて') {
      return ['すべて'];
    }
    
    const subs = new Set(
      equipment
        .filter(e => (e.mainCategory || e.category) === selectedMainCategory)
        .map(e => e.subCategory || 'すべて')
        .filter(s => s !== 'すべて')
    );
    
    return ['すべて', ...Array.from(subs)];
  }, [equipment, selectedMainCategory]);

  const categories = mainCategories;
  
  const filteredEquipment = useMemo(() => {
    return equipment
      .filter(item => {
        const mainCat = item.mainCategory || item.category;
        const mainCategoryMatch = selectedMainCategory === 'すべて' || mainCat === selectedMainCategory;
        
        const subCat = item.subCategory || 'すべて';
        const subCategoryMatch = selectedSubCategory === 'すべて' || subCat === selectedSubCategory;
        
        const searchMatch = searchQuery === '' || 
          item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (mainCat && mainCat.toLowerCase().includes(searchQuery.toLowerCase()));
        
        return mainCategoryMatch && subCategoryMatch && searchMatch;
      })
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }, [equipment, selectedMainCategory, selectedSubCategory, searchQuery]);
  
  const handleCellClick = useCallback((equipmentId, date) => {
    console.log('🎯 handleCellClick開始', { equipmentId, date });
    
    const auth = getAuth();
    const user = auth.currentUser;
    
    console.log('👤 現在のユーザー:', user);
    
    if (!user) {
      console.log('❌ ログインしていません');
      loginWithGoogle();
      return;
    }
    
    const key = getBookingKey(equipmentId, date);
    const currentBooking = getBooking(key);
    
    console.log('🔑 予約キー:', key);
    console.log('📋 現在の予約:', currentBooking);
    
    if (currentBooking?.userId === user.uid) {
      console.log('🗑️ 自分の予約をキャンセルします');
      removeBooking(key);
    } else if (!currentBooking) {
      console.log('✨ 新規予約を作成します');
      addBooking(key, {
        uid: user.uid,
        displayName: user.displayName || user.email,
        email: user.email
      });
    } else {
      console.log('⚠️ 他人の予約です');
      alert(`この機材は ${currentBooking.userName} さんが予約済みです`);
    }
  }, [getBookingKey, getBooking, addBooking, removeBooking, loginWithGoogle]);
  
  const handleDragEnd = useCallback((result) => {
    const { sourceId, destinationId } = result;
    
    if (!sourceId || !destinationId) return;
    
    const oldIndex = filteredEquipment.findIndex(item => item.id === sourceId);
    const newIndex = filteredEquipment.findIndex(item => item.id === destinationId);
    
    if (oldIndex === newIndex) return;
    
    const items = Array.from(filteredEquipment);
    const [reorderedItem] = items.splice(oldIndex, 1);
    items.splice(newIndex, 0, reorderedItem);
    
    const updatedEquipment = equipment.map(eq => {
      const newIndex = items.findIndex(item => item.id === eq.id);
      if (newIndex !== -1) {
        return { ...eq, order: newIndex };
      }
      return eq;
    });
    
    set(ref(database, 'equipment'), updatedEquipment).catch(error => {
      console.error('順序保存エラー:', error);
      alert('順序の保存に失敗しました。');
    });
  }, [filteredEquipment, equipment]);
  
  const handleAddEquipment = () => {
    setEditingEquipment({
      id: Date.now(),
      mainCategory: 'カメラ系',
      subCategory: 'すべて',
      category: 'カメラ系',
      name: '',
      status: 'active',
      imageUrl: null,
      imagePath: null,
      order: equipment.length,
      uploadingImage: false
    });
  };
  
  const handleEditEquipment = (item) => {
    const mainCat = item.mainCategory || item.category || 'カメラ系';
    const subCat = item.subCategory || 'すべて';
    
    setEditingEquipment({ 
      ...item, 
      mainCategory: mainCat,
      category: mainCat,
      subCategory: subCat,
      uploadingImage: false 
    });
  };
  
  const compressImage = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      
      reader.onload = (event) => {
        const img = new window.Image();
        img.src = event.target.result;
        
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          
          let width = img.width;
          let height = img.height;
          const maxSize = 800;
          
          if (width > height) {
            if (width > maxSize) {
              height *= maxSize / width;
              width = maxSize;
            }
          } else {
            if (height > maxSize) {
              width *= maxSize / height;
              height = maxSize;
            }
          }
          
          canvas.width = width;
          canvas.height = height;
          ctx.drawImage(img, 0, 0, width, height);
          
          canvas.toBlob(
            (blob) => {
              resolve(blob);
            },
            'image/jpeg',
            0.8
          );
        };
        
        img.onerror = () => reject(new Error('画像の読み込みに失敗しました'));
      };
      
      reader.onerror = () => reject(new Error('ファイルの読み込みに失敗しました'));
    });
  };
  
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      alert('画像ファイルを選択してください');
      return;
    }
   
    if (file.size > 10 * 1024 * 1024) {
      alert('ファイルサイズが大きすぎます。\n10MB以下の画像を選択してください。');
      return;
    }
  
    setEditingEquipment({ ...editingEquipment, uploadingImage: true });
    
    try {
      const compressedBlob = await compressImage(file);
      const compressedSizeKB = (compressedBlob.size / 1024).toFixed(2);
      
      const storage = getStorage();
      const imagePath = `equipment-images/${editingEquipment.id}-${Date.now()}.jpg`;
      const imageRef = storageRef(storage, imagePath);
      
      if (editingEquipment.imagePath) {
        try {
          const oldImageRef = storageRef(storage, editingEquipment.imagePath);
          await deleteObject(oldImageRef);
        } catch (error) {
          console.log('古い画像の削除をスキップ:', error);
        }
      }
      
      await uploadBytes(imageRef, compressedBlob);
      const downloadURL = await getDownloadURL(imageRef);
      
      setEditingEquipment({
        ...editingEquipment,
        imageUrl: downloadURL,
        imagePath: imagePath,
        uploadingImage: false
      });
      
      alert(`画像をアップロードしました！\n圧縮後: ${compressedSizeKB}KB`);
    } catch (error) {
      console.error('画像アップロードエラー:', error);
      alert('画像のアップロードに失敗しました。\n\nエラー内容: ' + error.message);
      setEditingEquipment({ ...editingEquipment, uploadingImage: false });
    }
  };
  
  const handleImageDelete = async () => {
    if (!window.confirm('画像を削除してもよろしいですか？')) {
      return;
    }
    
    try {
      if (editingEquipment.imagePath) {
        const storage = getStorage();
        const imageRef = storageRef(storage, editingEquipment.imagePath);
        await deleteObject(imageRef);
      }
      
      setEditingEquipment({
        ...editingEquipment,
        imageUrl: null,
        imagePath: null
      });
      
      alert('画像を削除しました');
    } catch (error) {
      console.error('画像削除エラー:', error);
      alert('画像の削除に失敗しました。\n\nエラー: ' + error.message);
    }
  };
  
  const handleSaveEquipment = () => {
    const mainCat = editingEquipment.mainCategory || editingEquipment.category;
    
    if (!editingEquipment.name || !mainCat) {
      alert('機材名と大カテゴリを入力してください');
      return;
    }
    
    const { uploadingImage, ...equipmentToSave } = {
      ...editingEquipment,
      mainCategory: mainCat,
      category: mainCat,
      subCategory: editingEquipment.subCategory || 'すべて'
    };
    
    saveEquipment(equipmentToSave);
    setEditingEquipment(null);
  };
  
  const handleDeleteEquipment = async (id) => {
    if (!window.confirm('この機材を削除してもよろしいですか?\n※予約データと画像も削除されます')) {
      return;
    }
    
    try {
      const equipmentToDelete = equipment.find(e => e.id === id);
      
      if (equipmentToDelete?.imagePath) {
        const storage = getStorage();
        const imageRef = storageRef(storage, equipmentToDelete.imagePath);
        try {
          await deleteObject(imageRef);
          console.log('画像を削除しました:', equipmentToDelete.imagePath);
        } catch (error) {
          console.warn('画像削除をスキップ:', error);
        }
      }
      
      await deleteEquipment(id);
      await removeEquipmentBookings(id);
      
      alert('機材を削除しました');
    } catch (error) {
      console.error('削除エラー:', error);
      alert('削除に失敗しました。\n\nエラー: ' + error.message);
    }
  };
  
  const handleToggleStatus = (id) => {
    toggleEquipmentStatus(id);
  };
  // 案件予約関連の関数
 const handleCreateProject = () => {
   setEditingProject(null);
   setShowProjectModal(true);
 };

 const handleEditProject = (project) => {
   setEditingProject(project);
   setShowProjectModal(true);
 };

 const handleSaveProject = (projectData) => {
   saveProject(projectData);
   setShowProjectModal(false);
   setEditingProject(null);
 };

 const handleDeleteProject = (projectId) => {
   deleteProject(projectId);
 };

 // 一括予約処理
 const handleBulkBooking = async (equipmentIds, date) => {
   if (!currentUser) {
     alert('ログインしてください');
     return;
   }

   let successCount = 0;
   let failCount = 0;

   for (const equipmentId of equipmentIds) {
     const key = getBookingKey(equipmentId, date);
     const currentBooking = getBooking(key);

     if (!currentBooking || currentBooking.userId === currentUser.uid) {
       try {
         await addBooking(key, {
           uid: currentUser.uid,
           displayName: currentUser.displayName || currentUser.email,
           email: currentUser.email
         });
         successCount++;
       } catch (error) {
         console.error('予約エラー:', error);
         failCount++;
       }
     }
   }

   if (successCount > 0) {
     alert(`✅ ${successCount}点の予約が完了しました${failCount > 0 ? `\n⚠️ ${failCount}点は予約できませんでした` : ''}`);
   } else {
     alert('予約できませんでした');
   }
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
  
  const goToPreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    setSelectedDate(newDate);
  };

  const goToNextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    setSelectedDate(newDate);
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
            booking.userName || booking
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
  };
  
  if (loading) {
    return (
      <div style={{...styles.container, display: 'flex', justifyContent: 'center', alignItems: 'center'}}>
        <div style={{fontSize: '1.5rem', color: '#667eea'}}>読み込み中...</div>
      </div>
    );
  }
  
  return (
    <div style={styles.container}>
      <div style={styles.mainContent}>
        
        <Header 
          currentUser={currentUser}
          loginWithGoogle={loginWithGoogle}
          logout={logout}
          setShowManagementModal={setShowManagementModal}
          exportToCSV={exportToCSV}
        />
        
        <ControlPanel
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          mainCategories={mainCategories}
          selectedMainCategory={selectedMainCategory}
          setSelectedMainCategory={setSelectedMainCategory}
          subCategories={subCategories}
          selectedSubCategory={selectedSubCategory}
          setSelectedSubCategory={setSelectedSubCategory}
          goToPreviousWeek={goToPreviousWeek}
          goToNextWeek={goToNextWeek}
          goToToday={goToToday}
          weekDates={weekDates}
          viewMode={viewMode}
          setViewMode={setViewMode}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          goToPreviousDay={goToPreviousDay}
          goToNextDay={goToNextDay}
        />
        
        {viewMode === 'week' ? (
          <EquipmentTable
            filteredEquipment={filteredEquipment}
            weekDates={weekDates}
            currentUser={currentUser}
            getBookingKey={getBookingKey}
            getBooking={getBooking}
            handleCellClick={handleCellClick}
            formatDate={formatDate}
            getDayOfWeek={getDayOfWeek}
            isWeekend={isWeekend}
            onDragEnd={handleDragEnd}
            selectedMainCategory={selectedMainCategory}
            mainCategories={mainCategories}
          />
        ) : viewMode === 'day' ? (
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '2rem',
            boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
          }}>
            {selectedMainCategory === 'すべて' ? (
              categories.filter(cat => cat !== 'すべて').map(category => {
                const categoryEquipment = filteredEquipment.filter(eq => eq.category === category);
                if (categoryEquipment.length === 0) return null;
                
                return (
                  <div key={category} style={{ marginBottom: '3rem' }}>
                    <h3 style={{
                      fontSize: '1.3rem',
                      fontWeight: 'bold',
                      color: '#374151',
                      marginBottom: '1.5rem',
                      paddingBottom: '0.8rem',
                      borderBottom: '3px solid #e5e7eb',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.8rem',
                    }}>
                      <span style={{
                        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        padding: '0.4rem 1rem',
                        borderRadius: '8px',
                        fontSize: '1.1rem',
                      }}>
                        {category}
                      </span>
                      <span style={{ color: '#9ca3af', fontSize: '1rem' }}>
                        ({categoryEquipment.length}件)
                      </span>
                    </h3>
                    
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: `repeat(auto-fill, minmax(${isMobile ? '140px' : '180px'}, 1fr))`,
                      gap: isMobile ? '1rem' : '1.5rem',
                    }}>
                      {categoryEquipment.map(eq => {
                        const key = getBookingKey(eq.id, selectedDate);
                        const booking = getBooking(key);
                        const isDisabled = eq.status === 'inactive';
                        
                        return (
                          <EquipmentCard
                            key={eq.id}
                            equipment={eq}
                            booking={booking}
                            currentUser={currentUser}
                            onClick={() => handleCellClick(eq.id, selectedDate)}
                            isDisabled={isDisabled}
                          />
                        );
                      })}
                    </div>
                  </div>
                );
              })
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: `repeat(auto-fill, minmax(${isMobile ? '140px' : '180px'}, 1fr))`,
                gap: isMobile ? '1rem' : '1.5rem',
              }}>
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
                      onClick={() => handleCellClick(eq.id, selectedDate)}
                      isDisabled={isDisabled}
                    />
                  );
                })}
              </div>
            )}
          </div>
          ) : viewMode === 'projects' ? (  // ← 変更！
 <ProjectsView
   currentUser={currentUser}
   projects={projects}
   equipment={equipment}
   bookings={bookings}
   onCreateProject={handleCreateProject}
   onEditProject={handleEditProject}
   onDeleteProject={handleDeleteProject}
   getBookingKey={getBookingKey}
   getBooking={getBooking}
   handleBulkBooking={handleBulkBooking}
   addBooking={addBooking}
   removeBooking={removeBooking}

 />
        ) : (
          <MyBookingsView
            currentUser={currentUser}
            bookings={bookings}
            equipment={equipment}
            removeBooking={removeBooking}
          />
        )}

        {filteredEquipment.length === 0 && viewMode !== 'my-bookings' && (
          <div style={{textAlign: 'center', padding: '4rem', color: '#6b7280', fontSize: '1.2rem'}}>
            該当する機材が見つかりませんでした
          </div>
        )}
      </div>
      
      {showManagementModal && (
        <ManagementModal
          setShowManagementModal={setShowManagementModal}
          equipment={equipment}
          categories={categories}
          managementCategoryFilter={managementCategoryFilter}
          setManagementCategoryFilter={setManagementCategoryFilter}
          handleAddEquipment={handleAddEquipment}
          handleToggleStatus={handleToggleStatus}
          handleEditEquipment={handleEditEquipment}
          handleDeleteEquipment={handleDeleteEquipment}
        />
      )}
      
      {editingEquipment && (
 <EditEquipmentModal
   editingEquipment={editingEquipment}
   setEditingEquipment={setEditingEquipment}
   categories={categories}
   handleImageUpload={handleImageUpload}
   handleImageDelete={handleImageDelete}
   handleSaveEquipment={handleSaveEquipment}
 />
 )}

 {showProjectModal && (
 <ProjectModal
   project={editingProject}
   equipment={equipment}
   onSave={handleSaveProject}
   onClose={() => {
     setShowProjectModal(false);
     setEditingProject(null);
   }}
 />
 )}

 </div>
 );
};
export default App;