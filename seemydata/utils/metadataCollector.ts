// Real-time metadata collection utilities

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

export class MetadataCollector {
  private locationWatchId: number | null = null;
  private metadataHistory: MetadataPoint[] = [];
  private updateCallback?: (metadata: MetadataPoint[]) => void;

  constructor(updateCallback?: (metadata: MetadataPoint[]) => void) {
    this.updateCallback = updateCallback;
  }

  // Set or update the callback for real-time updates
  setUpdateCallback(callback: (metadata: MetadataPoint[]) => void): void {
    this.updateCallback = callback;
    // Immediately call with current history
    if (this.metadataHistory.length > 0) {
      callback([...this.metadataHistory]);
    }
  }

  // Collect device information
  collectDeviceInfo(): DeviceInfo {
    return {
      platform: navigator.platform || 'Unknown',
      userAgent: navigator.userAgent,
      language: navigator.language || 'Unknown',
      screenResolution: `${window.screen.width}x${window.screen.height}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      cookieEnabled: navigator.cookieEnabled,
      onlineStatus: navigator.onLine,
    };
  }

  // Collect location data (requires permission)
  async collectLocation(): Promise<LocationData | null> {
    if (!navigator.geolocation) {
      return null;
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location: LocationData = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: Date.now(),
          };
          this.addMetadataPoint('location', location, 'location');
          resolve(location);
        },
        () => resolve(null),
        { enableHighAccuracy: true, timeout: 5000 }
      );
    });
  }

  // Start watching location
  startLocationTracking(): boolean {
    if (!navigator.geolocation) {
      return false;
    }

    this.locationWatchId = navigator.geolocation.watchPosition(
      (position) => {
        const location: LocationData = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: Date.now(),
        };
        this.addMetadataPoint('location', location, 'location');
      },
      () => {},
      { enableHighAccuracy: true }
    );
    return true;
  }

  // Stop location tracking
  stopLocationTracking(): void {
    if (this.locationWatchId !== null) {
      navigator.geolocation.clearWatch(this.locationWatchId);
      this.locationWatchId = null;
    }
  }

  // Collect browsing behavior
  collectBrowsingBehavior(): MetadataPoint[] {
    const behavior: MetadataPoint[] = [];

    // Page view
    behavior.push({
      type: 'page_view',
      value: window.location.href,
      timestamp: Date.now(),
      category: 'behavior',
    });

    // Referrer
    if (document.referrer) {
      behavior.push({
        type: 'referrer',
        value: document.referrer,
        timestamp: Date.now(),
        category: 'behavior',
      });
    }

    // Connection info
    const connection = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
    if (connection) {
      behavior.push({
        type: 'connection',
        value: {
          effectiveType: connection.effectiveType,
          downlink: connection.downlink,
          rtt: connection.rtt,
        },
        timestamp: Date.now(),
        category: 'network',
      });
    }

    // Time on page
    behavior.push({
      type: 'session_start',
      value: Date.now(),
      timestamp: Date.now(),
      category: 'behavior',
    });

    behavior.forEach(point => this.addMetadataPoint(point.type, point.value, point.category));
    return behavior;
  }

  // Collect all metadata
  async collectAll(): Promise<MetadataPoint[]> {
    const allMetadata: MetadataPoint[] = [];

    // Device info
    const deviceInfo = this.collectDeviceInfo();
    Object.entries(deviceInfo).forEach(([key, value]) => {
      allMetadata.push({
        type: `device_${key}`,
        value: value as string,
        timestamp: Date.now(),
        category: 'device',
      });
    });

    // Location (requires permission)
    const location = await this.collectLocation();
    if (location) {
      allMetadata.push({
        type: 'location',
        value: location,
        timestamp: Date.now(),
        category: 'location',
      });
    }

    // Browsing behavior
    const behavior = this.collectBrowsingBehavior();
    allMetadata.push(...behavior);

    return allMetadata;
  }

  private addMetadataPoint(type: string, value: any, category: MetadataPoint['category']): void {
    const point: MetadataPoint = {
      type,
      value,
      timestamp: Date.now(),
      category,
    };
    this.metadataHistory.push(point);
    
    // Keep only last 1000 points
    if (this.metadataHistory.length > 1000) {
      this.metadataHistory = this.metadataHistory.slice(-1000);
    }

    if (this.updateCallback) {
      this.updateCallback([...this.metadataHistory]);
    }
  }

  getMetadataHistory(): MetadataPoint[] {
    return [...this.metadataHistory];
  }

  clearHistory(): void {
    this.metadataHistory = [];
    if (this.updateCallback) {
      this.updateCallback([]);
    }
  }
}

