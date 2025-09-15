import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBqPAitWwJ1dA0exfJJ9rqaAqzkXfZxT5g",
  authDomain: "chatbot-2c1f5.firebaseapp.com",
  projectId: "chatbot-2c1f5",
  storageBucket: "chatbot-2c1f5.firebasestorage.app",
  messagingSenderId: "35543044406",
  appId: "1:35543044406:web:a2483c7d7477248458a397",
  measurementId: "G-SJ3FGTGGRH"
};

let app;
let auth;
let googleProvider;

try {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  googleProvider = new GoogleAuthProvider();
} catch (error) {
  console.error('Firebase initialization error:', error);
}

export { auth, googleProvider };