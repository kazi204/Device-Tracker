import React, { useState, useEffect } from 'react';
import { auth, googleProvider, signInWithPopup, signOut, onAuthStateChanged, User } from '../firebase';
import { LogIn, LogOut, Shield, Laptop, Smartphone, Plus, Search, Filter, ChevronRight, Trash2, Edit3, X, Image as ImageIcon, Calendar, Hash, Cpu, Info, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  loading: boolean;
}

export function Layout({ children, user, loading }: LayoutProps) {
  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans selection:bg-stone-200">
      <header className="sticky top-0 z-40 w-full bg-white/80 backdrop-blur-md border-bottom border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-stone-900 rounded-xl flex items-center justify-center text-white">
              <Shield size={24} />
            </div>
            <h1 className="text-xl font-semibold tracking-tight hidden sm:block">DeviceTracker</h1>
          </div>

          <div className="flex items-center gap-4">
            {loading ? (
              <div className="w-8 h-8 rounded-full bg-stone-200 animate-pulse" />
            ) : user ? (
              <div className="flex items-center gap-3">
                <div className="hidden sm:flex flex-col items-end">
                  <span className="text-sm font-medium">{user.displayName}</span>
                  <button onClick={handleLogout} className="text-xs text-stone-500 hover:text-stone-900 transition-colors">Sign out</button>
                </div>
                <img src={user.photoURL || ''} alt={user.displayName || ''} className="w-10 h-10 rounded-full border border-stone-200" referrerPolicy="no-referrer" />
              </div>
            ) : (
              <button
                onClick={handleLogin}
                className="flex items-center gap-2 py-2 px-4 bg-stone-900 text-white rounded-xl text-sm font-medium hover:bg-stone-800 transition-all active:scale-95"
              >
                <LogIn size={18} />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!user && !loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-md"
            >
              <div className="w-20 h-20 bg-stone-100 rounded-3xl flex items-center justify-center mx-auto mb-6 text-stone-400">
                <Shield size={40} />
              </div>
              <h2 className="text-3xl font-semibold mb-4">Secure your hardware records</h2>
              <p className="text-stone-500 mb-8 leading-relaxed">
                Store sensitive device information like IMEI, MAC addresses, and serial numbers in a secure, private dashboard.
              </p>
              <button
                onClick={handleLogin}
                className="inline-flex items-center gap-2 py-3 px-8 bg-stone-900 text-white rounded-2xl font-medium hover:bg-stone-800 transition-all shadow-lg shadow-stone-200"
              >
                <LogIn size={20} />
                <span>Get Started with Google</span>
              </button>
            </motion.div>
          </div>
        ) : (
          children
        )}
      </main>

      <footer className="border-t border-stone-200 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-stone-400 text-sm">
          <p>&copy; {new Date().getFullYear()} DeviceTracker. Secure & Private.</p>
        </div>
      </footer>
    </div>
  );
}
