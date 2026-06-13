import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import MashaChat from './components/MashaChat';
import AuthModal from './components/AuthModal';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import AdminDashboard from './pages/AdminDashboard';
import { useEffect } from 'react';
import { auth, db } from './firebase/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

function App() {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Global sync for existing authenticated users
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          await setDoc(doc(db, 'usuarios', user.uid), {
            nombre: user.displayName || 'Usuario',
            email: user.email,
            foto: user.photoURL || '',
            ultimoAcceso: serverTimestamp()
          }, { merge: true });
        } catch (error) {
          console.error("Error sincronizando usuario global:", error);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  return (
    <Router>
      <div className="relative min-h-screen">
        {/* Navbar and Modals are outside Routes so they are available globally (except we might not want Navbar on Dashboard) */}
        {/* Actually, it's better to render Navbar conditionally or inside LandingPage, but to keep it simple we render it inside a wrapper for the landing route */}
        <Routes>
          <Route 
            path="/" 
            element={
              <>
                <Navbar 
                  onOpenChat={() => setIsChatOpen(true)} 
                  onOpenAuth={() => setIsAuthOpen(true)}
                />
                <LandingPage onOpenChat={() => setIsChatOpen(true)} />
              </>
            } 
          />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
        </Routes>

        <MashaChat isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
        <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
      </div>
    </Router>
  );
}

export default App;
