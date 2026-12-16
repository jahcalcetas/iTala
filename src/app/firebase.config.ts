// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: 'AIzaSyDQBmSj7An3X4Ef8KSIPkGI_atvjE8ObKg',
  authDomain: 'itala-app.firebaseapp.com',
  projectId: 'itala-app',
  storageBucket: 'itala-app.firebasestorage.app',
  messagingSenderId: '290604010854',
  appId: '1:290604010854:web:17cf9147099b0548340ca7',
  measurementId: 'G-FTFWMPZH7Z'
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
