import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged, User, auth } from './firebase';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { DeviceForm } from './components/DeviceForm';
import { DeviceDetails } from './components/DeviceDetails';
import { EditDevice } from './components/EditDevice';
import { ErrorBoundary } from './components/ErrorBoundary';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return (
    <ErrorBoundary>
      <Router>
        <Layout user={user} loading={loading}>
          <Routes>
            <Route path="/" element={user ? <Dashboard /> : <Navigate to="/" />} />
            <Route path="/add" element={user ? <DeviceForm /> : <Navigate to="/" />} />
            <Route path="/device/:id" element={user ? <DeviceDetails /> : <Navigate to="/" />} />
            <Route path="/edit/:id" element={user ? <EditDevice /> : <Navigate to="/" />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Layout>
      </Router>
    </ErrorBoundary>
  );
}

