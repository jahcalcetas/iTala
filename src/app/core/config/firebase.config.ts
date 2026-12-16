import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyDQBmSj7An3X4Ef8KSIPkGI_atvjE8ObKg',
  authDomain: 'itala-app.firebaseapp.com',
  projectId: 'itala-app',
  storageBucket: 'itala-app.firebasestorage.app',
  messagingSenderId: '290604010854',
  appId: '1:290604010854:web:17cf9147099b0548340ca7',
  measurementId: 'G-FTFWMPZH7Z'
};

export const firebaseApp = initializeApp(firebaseConfig);

export const firebaseAuth = getAuth(firebaseApp);

export const db = getFirestore(firebaseApp);
