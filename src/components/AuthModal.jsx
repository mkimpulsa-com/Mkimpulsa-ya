import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { auth, googleProvider, signInWithPopup, db } from '../firebase/firebaseConfig';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

export default function AuthModal({ isOpen, onClose }) {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleAuth = async () => {
    setError('');
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      // Save or update user in Firestore
      await setDoc(doc(db, 'usuarios', user.uid), {
        nombre: user.displayName || 'Usuario',
        email: user.email,
        foto: user.photoURL || '',
        ultimoAcceso: serverTimestamp()
      }, { merge: true });

      onClose();
    } catch (err) {
      console.error(err);
      setError('Ocurrió un error al autenticar con Google. Intentá de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      >
        <motion.div
          initial={{ scale: 0.95, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 20 }}
          className="relative w-full max-w-sm glass-premium rounded-3xl p-8 border border-white/10 shadow-2xl text-center"
        >
          {/* Close Button */}
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-brand-text-muted hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-colors"
          >
            <X size={20} />
          </button>

          <div className="mb-8 space-y-2 mt-4">
            <div className="w-16 h-16 mx-auto bg-gradient-to-tr from-brand-electric to-brand-violet rounded-2xl flex items-center justify-center shadow-lg shadow-brand-violet/20 mb-4">
              <span className="font-display font-bold text-2xl text-white">MK</span>
            </div>
            <h2 className="font-display font-bold text-2xl text-white">
              Ingresá a tu cuenta
            </h2>
            <p className="text-sm text-brand-text-muted">
              Accedé rápidamente para gestionar tus proyectos con MK Impulsa.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center">
              {error}
            </div>
          )}

          <button
            onClick={handleGoogleAuth}
            disabled={loading}
            className="w-full py-4 rounded-xl bg-white text-black font-bold flex items-center justify-center space-x-3 hover:bg-gray-100 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-70 disabled:hover:scale-100 shadow-xl shadow-white/5"
          >
            {loading ? (
              <span className="animate-pulse">Conectando...</span>
            ) : (
              <>
                <svg viewBox="0 0 24 24" className="w-6 h-6">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span>Continuar con Google</span>
              </>
            )}
          </button>
          
          <p className="mt-6 text-xs text-brand-text-muted/70">
            Al continuar, aceptás los términos de privacidad y seguridad de Google.
          </p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
