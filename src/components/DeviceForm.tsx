import React, { useState, useEffect, useRef } from 'react';
import { db, auth, collection, addDoc, updateDoc, doc, serverTimestamp, handleFirestoreError, OperationType } from '../firebase';
import { Device, CustomField } from '../types';
import { Plus, X, Save, Image as ImageIcon, Trash2, Smartphone, Laptop, Router, Watch, Monitor, Tablet, HardDrive, Cpu, Info, Calendar, Hash, Shield, Edit3 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';

const DEVICE_TYPES = [
  { value: 'Phone', icon: Smartphone },
  { value: 'Laptop', icon: Laptop },
  { value: 'Router', icon: Router },
  { value: 'Watch', icon: Watch },
  { value: 'Monitor', icon: Monitor },
  { value: 'Tablet', icon: Tablet },
  { value: 'Storage', icon: HardDrive },
  { value: 'Other', icon: Cpu },
];

interface DeviceFormProps {
  initialData?: Device;
  isEditing?: boolean;
}

export function DeviceForm({ initialData, isEditing = false }: DeviceFormProps) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<Device>>(
    initialData || {
      name: '',
      type: 'Phone',
      imei: '',
      macAddress: '',
      serialNumber: '',
      purchaseDate: '',
      notes: '',
      images: [],
      customFields: [],
    }
  );

  const [newFieldName, setNewFieldName] = useState('');
  const [newFieldValue, setNewFieldValue] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const addCustomField = () => {
    if (newFieldName && newFieldValue) {
      setFormData(prev => ({
        ...prev,
        customFields: [...(prev.customFields || []), { fieldName: newFieldName, value: newFieldValue }]
      }));
      setNewFieldName('');
      setNewFieldValue('');
    }
  };

  const removeCustomField = (index: number) => {
    setFormData(prev => ({
      ...prev,
      customFields: prev.customFields?.filter((_, i) => i !== index)
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        // Limit base64 size for Firestore (very rough check)
        if (base64String.length > 500000) {
          alert('Image is too large for this demo storage. Please use a smaller image (< 500KB).');
          return;
        }
        setFormData(prev => ({
          ...prev,
          images: [...(prev.images || []), base64String]
        }));
      };
      reader.readAsDataURL(file as Blob);
    });
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images?.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    setLoading(true);
    try {
      const dataToSave = {
        ...formData,
        userId: auth.currentUser.uid,
        updatedAt: serverTimestamp(),
      };

      if (isEditing && initialData?.id) {
        await updateDoc(doc(db, 'devices', initialData.id), dataToSave);
      } else {
        await addDoc(collection(db, 'devices'), {
          ...dataToSave,
          createdAt: serverTimestamp(),
        });
      }
      navigate('/');
    } catch (error) {
      handleFirestoreError(error, isEditing ? OperationType.UPDATE : OperationType.CREATE, 'devices');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-8 pb-20">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-semibold tracking-tight">
          {isEditing ? 'Edit Device' : 'Add New Device'}
        </h2>
        <button
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 py-3 px-8 bg-stone-900 text-white rounded-2xl font-medium hover:bg-stone-800 transition-all shadow-lg shadow-stone-200 disabled:opacity-50"
        >
          {loading ? 'Saving...' : <><Save size={20} /><span>Save Device</span></>}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Basic Info */}
        <section className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm space-y-6">
          <div className="flex items-center gap-2 text-stone-400 mb-2">
            <Info size={18} />
            <span className="text-xs font-semibold uppercase tracking-wider">Basic Information</span>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Device Name *</label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g. MacBook Pro 16"
                className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-stone-900 focus:border-transparent transition-all outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Device Type</label>
              <div className="grid grid-cols-4 gap-2">
                {DEVICE_TYPES.map(type => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, type: type.value }))}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all ${
                      formData.type === type.value
                        ? 'bg-stone-900 border-stone-900 text-white shadow-md'
                        : 'bg-white border-stone-200 text-stone-500 hover:border-stone-400'
                    }`}
                  >
                    <type.icon size={20} className="mb-1" />
                    <span className="text-[10px] font-medium">{type.value}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Purchase Date</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                <input
                  type="date"
                  name="purchaseDate"
                  value={formData.purchaseDate}
                  onChange={handleInputChange}
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-stone-900 focus:border-transparent transition-all outline-none"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Technical Identifiers */}
        <section className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm space-y-6">
          <div className="flex items-center gap-2 text-stone-400 mb-2">
            <Shield size={18} />
            <span className="text-xs font-semibold uppercase tracking-wider">Secure Identifiers</span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">IMEI Number</label>
              <div className="relative">
                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                <input
                  type="text"
                  name="imei"
                  value={formData.imei}
                  onChange={handleInputChange}
                  placeholder="15-digit IMEI"
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-stone-900 focus:border-transparent transition-all outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">MAC Address</label>
              <div className="relative">
                <Cpu className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                <input
                  type="text"
                  name="macAddress"
                  value={formData.macAddress}
                  onChange={handleInputChange}
                  placeholder="00:00:00:00:00:00"
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-stone-900 focus:border-transparent transition-all outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1">Serial Number</label>
              <div className="relative">
                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                <input
                  type="text"
                  name="serialNumber"
                  value={formData.serialNumber}
                  onChange={handleInputChange}
                  placeholder="Manufacturer Serial"
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-stone-200 focus:ring-2 focus:ring-stone-900 focus:border-transparent transition-all outline-none"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Custom Fields */}
        <section className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm space-y-6 md:col-span-2">
          <div className="flex items-center gap-2 text-stone-400 mb-2">
            <Plus size={18} />
            <span className="text-xs font-semibold uppercase tracking-wider">Custom Fields</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {formData.customFields?.map((field, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex items-center justify-between p-4 bg-stone-50 rounded-2xl border border-stone-100"
                >
                  <div>
                    <p className="text-[10px] font-bold text-stone-400 uppercase tracking-tight">{field.fieldName}</p>
                    <p className="text-sm font-medium">{field.value}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCustomField(index)}
                    className="p-2 text-stone-400 hover:text-red-500 transition-colors"
                  >
                    <X size={16} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>

            <div className="p-4 bg-stone-50 rounded-2xl border border-dashed border-stone-300 space-y-3">
              <input
                type="text"
                placeholder="Field Name (e.g. Warranty)"
                value={newFieldName}
                onChange={(e) => setNewFieldName(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-stone-200 outline-none focus:border-stone-400"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Value"
                  value={newFieldValue}
                  onChange={(e) => setNewFieldValue(e.target.value)}
                  className="flex-1 px-3 py-2 text-sm rounded-lg border border-stone-200 outline-none focus:border-stone-400"
                />
                <button
                  type="button"
                  onClick={addCustomField}
                  className="p-2 bg-stone-900 text-white rounded-lg hover:bg-stone-800 transition-colors"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Images */}
        <section className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm space-y-6 md:col-span-2">
          <div className="flex items-center gap-2 text-stone-400 mb-2">
            <ImageIcon size={18} />
            <span className="text-xs font-semibold uppercase tracking-wider">Device Images</span>
          </div>

          <div className="flex flex-wrap gap-4">
            <AnimatePresence>
              {formData.images?.map((img, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="relative w-32 h-32 rounded-2xl overflow-hidden border border-stone-200 group"
                >
                  <img src={img} alt="Preview" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                  >
                    <X size={14} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-32 h-32 rounded-2xl border-2 border-dashed border-stone-200 flex flex-col items-center justify-center text-stone-400 hover:border-stone-400 hover:text-stone-600 transition-all bg-stone-50"
            >
              <Plus size={24} className="mb-2" />
              <span className="text-xs font-medium">Add Image</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageUpload}
              multiple
              accept="image/*"
              className="hidden"
            />
          </div>
          <p className="text-[10px] text-stone-400 italic">Note: Images are stored as base64 in Firestore for this demo. Max 500KB per image recommended.</p>
        </section>

        {/* Notes */}
        <section className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm space-y-6 md:col-span-2">
          <div className="flex items-center gap-2 text-stone-400 mb-2">
            <Edit3 size={18} />
            <span className="text-xs font-semibold uppercase tracking-wider">Additional Notes</span>
          </div>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleInputChange}
            rows={4}
            placeholder="Any extra details, damage reports, or location info..."
            className="w-full px-4 py-3 rounded-2xl border border-stone-200 focus:ring-2 focus:ring-stone-900 focus:border-transparent transition-all outline-none resize-none"
          />
        </section>
      </div>
    </form>
  );
}
