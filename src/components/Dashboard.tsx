import React, { useState, useEffect } from 'react';
import { db, auth, collection, onSnapshot, query, where, orderBy, limit, deleteDoc, doc, handleFirestoreError, OperationType, onAuthStateChanged } from '../firebase';
import { Device } from '../types';
import { Plus, Search, Filter, Smartphone, Laptop, Router, Watch, Monitor, Tablet, HardDrive, Cpu, ChevronRight, Trash2, Edit3, Shield, Info, Hash } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';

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

export function Dashboard() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [currentUser, setCurrentUser] = useState(auth.currentUser);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribeAuth();
  }, []);

  useEffect(() => {
    if (!currentUser) return;

    const q = query(
      collection(db, 'devices'),
      where('userId', '==', currentUser.uid),
      orderBy('createdAt', 'desc'),
      limit(100)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const deviceList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Device[];
      setDevices(deviceList);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'devices');
    });

    return () => unsubscribe();
  }, [currentUser]);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    e.preventDefault();
    if (!window.confirm('Are you sure you want to delete this device?')) return;

    try {
      await deleteDoc(doc(db, 'devices', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `devices/${id}`);
    }
  };

  const filteredDevices = devices.filter(device => {
    const matchesSearch = 
      device.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      device.imei?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      device.macAddress?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      device.serialNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterType === 'All' || device.type === filterType;
    
    return matchesSearch && matchesFilter;
  });

  const deviceTypes = ['All', ...Array.from(new Set(devices.map(d => d.type)))];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight">Your Devices</h2>
          <p className="text-stone-500 mt-1">Manage and track your hardware inventory.</p>
        </div>
        <Link
          to="/add"
          className="inline-flex items-center justify-center gap-2 py-3 px-6 bg-stone-900 text-white rounded-2xl font-medium hover:bg-stone-800 transition-all shadow-lg shadow-stone-200 active:scale-95"
        >
          <Plus size={20} />
          <span>Add New Device</span>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
          <input
            type="text"
            placeholder="Search by name, IMEI, MAC, or Serial..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-2xl border border-stone-200 focus:ring-2 focus:ring-stone-900 focus:border-transparent transition-all outline-none bg-white"
          />
        </div>
        <div className="relative min-w-[160px]">
          <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="w-full pl-12 pr-4 py-3 rounded-2xl border border-stone-200 focus:ring-2 focus:ring-stone-900 focus:border-transparent transition-all outline-none bg-white appearance-none cursor-pointer"
          >
            {deviceTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-64 bg-stone-100 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : filteredDevices.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredDevices.map((device) => {
              const Icon = TYPE_ICONS[device.type] || Cpu;
              return (
                <motion.div
                  key={device.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.2 }}
                >
                  <Link
                    to={`/device/${device.id}`}
                    className="group block bg-white rounded-3xl border border-stone-200 overflow-hidden hover:shadow-xl hover:shadow-stone-200/50 transition-all duration-300 relative"
                  >
                    <div className="aspect-video bg-stone-100 relative overflow-hidden">
                      {device.images && device.images.length > 0 ? (
                        <img 
                          src={device.images[0]} 
                          alt={device.name} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-stone-300">
                          <Icon size={48} strokeWidth={1.5} />
                        </div>
                      )}
                      <div className="absolute top-4 left-4 py-1 px-3 bg-white/90 backdrop-blur-sm rounded-full text-[10px] font-bold uppercase tracking-wider text-stone-600 shadow-sm">
                        {device.type}
                      </div>
                    </div>

                    <div className="p-6">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-lg font-semibold truncate pr-4">{device.name}</h3>
                        <div className="flex gap-1">
                          <button
                            onClick={(e) => {
                              e.preventDefault();
                              navigate(`/edit/${device.id}`);
                            }}
                            className="p-2 text-stone-400 hover:text-stone-900 hover:bg-stone-50 rounded-lg transition-all"
                          >
                            <Edit3 size={16} />
                          </button>
                          <button
                            onClick={(e) => handleDelete(e, device.id!)}
                            className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2 text-sm text-stone-500">
                        {device.imei && (
                          <div className="flex items-center gap-2">
                            <Shield size={14} className="text-stone-300" />
                            <span className="font-mono text-xs truncate">IMEI: {device.imei}</span>
                          </div>
                        )}
                        {device.serialNumber && (
                          <div className="flex items-center gap-2">
                            <Hash size={14} className="text-stone-300" />
                            <span className="font-mono text-xs truncate">S/N: {device.serialNumber}</span>
                          </div>
                        )}
                      </div>

                      <div className="mt-6 flex items-center text-stone-900 font-medium text-sm group-hover:translate-x-1 transition-transform">
                        <span>View Details</span>
                        <ChevronRight size={16} className="ml-1" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-dashed border-stone-300 py-20 flex flex-col items-center justify-center text-center px-4">
          <div className="w-16 h-16 bg-stone-50 rounded-2xl flex items-center justify-center text-stone-300 mb-4">
            <Search size={32} />
          </div>
          <h3 className="text-xl font-medium text-stone-900">No devices found</h3>
          <p className="text-stone-500 mt-2 max-w-xs">
            {searchTerm || filterType !== 'All' 
              ? "Try adjusting your search or filters to find what you're looking for."
              : "Start by adding your first device to your secure inventory."}
          </p>
          {!searchTerm && filterType === 'All' && (
            <Link
              to="/add"
              className="mt-6 inline-flex items-center gap-2 py-2 px-6 bg-stone-900 text-white rounded-xl font-medium hover:bg-stone-800 transition-all"
            >
              <Plus size={18} />
              <span>Add Device</span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
