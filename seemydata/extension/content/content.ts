// Content script for real-time metadata collection

import { MetadataPoint } from '../types/metadata';
import { saveMetadataPoint } from '../utils/storage';

// Collect device information
function collectDeviceInfo(): MetadataPoint[] {
  const points: MetadataPoint[] = [];
  const now = Date.now();

  const deviceInfo = {
    platform: navigator.platform || 'Unknown',
    userAgent: navigator.userAgent,
    language: navigator.language || 'Unknown',
    screenResolution: `${window.screen.width}x${window.screen.height}`,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    cookieEnabled: navigator.cookieEnabled,
    onlineStatus: navigator.onLine,
  };

  Object.entries(deviceInfo).forEach(([key, value]) => {
    points.push({
      type: `device_${key}`,
      value: String(value),
      timestamp: now,
      category: 'device',
    });
  });

  return points;
}

// Collect browsing behavior
function collectBrowsingBehavior(): MetadataPoint[] {
  const points: MetadataPoint[] = [];
  const now = Date.now();

  // Page view
  points.push({
    type: 'page_view',
    value: window.location.href,
    timestamp: now,
    category: 'behavior',
  });

  // Referrer
  if (document.referrer) {
    points.push({
      type: 'referrer',
      value: document.referrer,
      timestamp: now,
      category: 'behavior',
    });
  }

  // Connection info (check availability first)
  try {
    const connection = (navigator as any).connection || 
                       (navigator as any).mozConnection || 
                       (navigator as any).webkitConnection;
    if (connection && typeof connection === 'object') {
      const connectionData: any = {};
      if ('effectiveType' in connection) connectionData.effectiveType = connection.effectiveType;
      if ('downlink' in connection) connectionData.downlink = connection.downlink;
      if ('rtt' in connection) connectionData.rtt = connection.rtt;
      
      if (Object.keys(connectionData).length > 0) {
        points.push({
          type: 'connection',
          value: connectionData,
          timestamp: now,
          category: 'network',
        });
      }
    }
  } catch (error) {
    // Connection API not available or error accessing it
    // Silently continue
  }

  return points;
}

// Initialize collection
async function initializeCollection() {
  // Initial collection
  const devicePoints = collectDeviceInfo();
  const behaviorPoints = collectBrowsingBehavior();

  // Save all points
  for (const point of [...devicePoints, ...behaviorPoints]) {
    try {
      await saveMetadataPoint(point);
    } catch (error) {
      console.error('Error saving metadata point:', error);
    }
  }

  // Update badge
  chrome.runtime.sendMessage({ type: 'update_badge' }).catch((error: any) => {
    // Ignore errors if extension context is invalidated
    if (error && error.message && !error.message.includes('Extension context invalidated')) {
      console.error('Error sending message:', error);
    }
  });

  // Track page visibility changes
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      const points = collectBrowsingBehavior();
      points.forEach(point => saveMetadataPoint(point).catch(console.error));
      chrome.runtime.sendMessage({ type: 'update_badge' }).catch(console.error);
    }
  });

  // Track URL changes (for SPAs) with throttling
  let lastUrl = location.href;
  let lastUrlChangeTime = Date.now();
  const URL_CHANGE_THROTTLE = 1000; // 1 second throttle

  const urlObserver = new MutationObserver(() => {
    const now = Date.now();
    const url = location.href;
    
    // Throttle URL change detection
    if (url !== lastUrl && (now - lastUrlChangeTime) > URL_CHANGE_THROTTLE) {
      lastUrl = url;
      lastUrlChangeTime = now;
      
      const points = collectBrowsingBehavior();
      points.forEach(point => saveMetadataPoint(point).catch(console.error));
      
      chrome.runtime.sendMessage({ type: 'update_badge' }).catch((error: any) => {
        // Ignore context invalidated errors
        if (error && error.message && !error.message.includes('Extension context invalidated')) {
          console.error('Error sending message:', error);
        }
      });
    }
  });
  
  urlObserver.observe(document, { subtree: true, childList: true });
}

// Location collection (requires permission)
async function collectLocation(): Promise<void> {
  if (!navigator.geolocation) {
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const location: MetadataPoint = {
        type: 'location',
        value: {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
        },
        timestamp: Date.now(),
        category: 'location',
      };

      try {
        await saveMetadataPoint(location);
        chrome.runtime.sendMessage({ type: 'update_badge' }).catch(console.error);
      } catch (error) {
        console.error('Error saving location:', error);
      }
    },
    () => {
      // Permission denied or error
    },
    { enableHighAccuracy: true, timeout: 5000 }
  );
}

// Start collection
initializeCollection();

// Periodic collection (every 30 seconds)
setInterval(() => {
  const points = collectBrowsingBehavior();
  points.forEach(point => saveMetadataPoint(point).catch(console.error));
  chrome.runtime.sendMessage({ type: 'update_badge' }).catch(console.error);
}, 30000);

