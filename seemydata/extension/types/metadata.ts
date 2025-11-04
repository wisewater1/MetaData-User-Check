export interface MetadataPoint {
  type: string;
  value: string | number | object;
  timestamp: number;
  category: 'location' | 'device' | 'behavior' | 'network' | 'other';
}

export interface DeviceInfo {
  platform: string;
  userAgent: string;
  language: string;
  screenResolution: string;
  timezone: string;
  cookieEnabled: boolean;
  onlineStatus: boolean;
}

export interface LocationData {
  latitude?: number;
  longitude?: number;
  accuracy?: number;
  city?: string;
  country?: string;
  timestamp: number;
}

