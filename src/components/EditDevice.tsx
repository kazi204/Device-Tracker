import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db, doc, getDoc, handleFirestoreError, OperationType } from '../firebase';
import { Device } from '../types';
import { DeviceForm } from './DeviceForm';

export function EditDevice() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [device, setDevice] = useState<Device | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDevice = async () => {
      if (!id) return;
      try {
        const docSnap = await getDoc(doc(db, 'devices', id));
        if (docSnap.exists()) {
          setDevice({ id: docSnap.id, ...docSnap.data() } as Device);
        } else {
          navigate('/');
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `devices/${id}`);
      } finally {
        setLoading(false);
      }
    };

    fetchDevice();
  }, [id, navigate]);

  if (loading) return <div className="h-96 bg-stone-100 rounded-3xl animate-pulse" />;
  if (!device) return null;

  return <DeviceForm initialData={device} isEditing />;
}
