import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { db, doc, getDoc, deleteDoc, handleFirestoreError, OperationType } from '../firebase';
import { Device } from '../types';
import { Smartphone, Laptop, Router, Watch, Monitor, Tablet, HardDrive, Cpu, ChevronLeft, Edit3, Trash2, Shield, Hash, Cpu as MacIcon, Calendar, Info, Image as ImageIcon, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';

const TYPE_ICONS: Record<string, any> = {
  Phone: Smartphone,
  Laptop: Laptop,
  Router: Router,
  Watch: Watch,
  Monitor: Monitor,
  Tablet: Tablet,
  Storage: HardDrive,
  Other: Cpu,
};

export function DeviceDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [device, setDevice] = useState<Device | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState<string | null>(null);

  useEffect(() => {
    const fetchDevice = async () => {
      if (!id) return;
      try {
        const docSnap = await getDoc(doc(db, 'devices', id));
        if (docSnap.exists()) {
          const data = { id: docSnap.id, ...docSnap.data() } as Device;
          setDevice(data);
          if (data.images && data.images.length > 0) {
            setActiveImage(data.images[0]);
          }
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

  const handleDelete = async () => {
    if (!id || !window.confirm('Are you sure you want to delete this device? This action cannot be undone.')) return;

    try {
      await deleteDoc(doc(db, 'devices', id));
      navigate('/');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `devices/${id}`);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto space-y-8 animate-pulse">
        <div className="h-10 w-48 bg-stone-200 rounded-xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="aspect-square bg-stone-200 rounded-3xl" />
          <div className="space-y-4">
            <div className="h-12 w-3/4 bg-stone-200 rounded-xl" />
            <div className="h-6 w-1/2 bg-stone-200 rounded-xl" />
            <div className="h-32 w-full bg-stone-200 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!device) return null;

  const Icon = TYPE_ICONS[device.type] || Cpu;

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2 text-stone-500 hover:text-stone-900 transition-colors font-medium">
          <ChevronLeft size={20} />
          <span>Back to Dashboard</span>
        </Link>
        <div className="flex gap-3">
          <Link
            to={`/edit/${device.id}`}
            className="flex items-center gap-2 py-2 px-4 bg-white border border-stone-200 rounded-xl text-sm font-medium hover:bg-stone-50 transition-all shadow-sm"
          >
            <Edit3 size={18} />
            <span>Edit</span>
          </Link>
          <button
            onClick={handleDelete}
            className="flex items-center gap-2 py-2 px-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium hover:bg-red-100 transition-all"
          >
            <Trash2 size={18} />
            <span>Delete</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Gallery */}
        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="aspect-square bg-stone-100 rounded-[2.5rem] overflow-hidden border border-stone-200 shadow-inner flex items-center justify-center"
          >
            {activeImage ? (
              <img src={activeImage} alt={device.name} className="w-full h-full object-cover" />
            ) : (
              <Icon size={120} className="text-stone-300" strokeWidth={1} />
            )}
          </motion.div>
          
          {device.images && device.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
              {device.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(img)}
                  className={`relative w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0 border-2 transition-all ${
                    activeImage === img ? 'border-stone-900 scale-95' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`View ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="space-y-8">
          <div>
            <div className="inline-flex items-center gap-2 py-1 px-3 bg-stone-100 rounded-full text-[10px] font-bold uppercase tracking-widest text-stone-500 mb-4">
              {device.type}
            </div>
            <h2 className="text-4xl font-semibold tracking-tight text-stone-900">{device.name}</h2>
            {device.purchaseDate && (
              <p className="text-stone-500 mt-2 flex items-center gap-2">
                <Calendar size={16} />
                <span>Purchased on {new Date(device.purchaseDate).toLocaleDateString(undefined, { dateStyle: 'long' })}</span>
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 bg-white rounded-3xl border border-stone-200 shadow-sm">
              <div className="flex items-center gap-2 text-stone-400 mb-2">
                <Shield size={16} />
                <span className="text-[10px] font-bold uppercase tracking-wider">IMEI Number</span>
              </div>
              <p className="font-mono text-sm break-all">{device.imei || 'Not recorded'}</p>
            </div>
            <div className="p-5 bg-white rounded-3xl border border-stone-200 shadow-sm">
              <div className="flex items-center gap-2 text-stone-400 mb-2">
                <MacIcon size={16} />
                <span className="text-[10px] font-bold uppercase tracking-wider">MAC Address</span>
              </div>
              <p className="font-mono text-sm break-all">{device.macAddress || 'Not recorded'}</p>
            </div>
            <div className="p-5 bg-white rounded-3xl border border-stone-200 shadow-sm sm:col-span-2">
              <div className="flex items-center gap-2 text-stone-400 mb-2">
                <Hash size={16} />
                <span className="text-[10px] font-bold uppercase tracking-wider">Serial Number</span>
              </div>
              <p className="font-mono text-sm break-all">{device.serialNumber || 'Not recorded'}</p>
            </div>
          </div>

          {device.customFields && device.customFields.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-stone-400">
                <Info size={18} />
                <span className="text-xs font-semibold uppercase tracking-wider">Additional Details</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {device.customFields.map((field, idx) => (
                  <div key={idx} className="flex flex-col p-4 bg-stone-50 rounded-2xl border border-stone-100">
                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-tight">{field.fieldName}</span>
                    <span className="text-sm font-medium">{field.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {device.notes && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-stone-400">
                <Edit3 size={18} />
                <span className="text-xs font-semibold uppercase tracking-wider">Notes</span>
              </div>
              <div className="p-6 bg-stone-50 rounded-3xl border border-stone-100 text-stone-700 leading-relaxed whitespace-pre-wrap">
                {device.notes}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
