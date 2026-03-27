import { Timestamp } from 'firebase/firestore';

export interface CustomField {
  fieldName: string;
  value: string;
}

export interface Device {
  id?: string;
  name: string;
  type: string;
  imei?: string;
  macAddress?: string;
  serialNumber?: string;
  purchaseDate?: string;
  notes?: string;
  images?: string[];
  customFields?: CustomField[];
  userId: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}
