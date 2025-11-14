import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyDPW82OFARC6yfkMcKA8hhffKfFW7ZRteE",
  authDomain: "equipment-booking-test.firebaseapp.com",
  databaseURL: "https://equipment-booking-test-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "equipment-booking-test",
  storageBucket: "equipment-booking-test.firebasestorage.app",
  messagingSenderId: "877745846585",
  appId: "1:877745846585:web:4050460013e4b5992510e8"
};

const app = initializeApp(firebaseConfig);
export const database = getDatabase(app);
export const auth = getAuth(app);