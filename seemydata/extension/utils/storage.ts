import { MetadataPoint } from '../types/metadata';

const STORAGE_KEY = 'metadata_history';
const MAX_HISTORY = 1000;
const STORAGE_QUOTA_WARNING = 0.9; // Warn at 90% of quota

// Validate MetadataPoint structure
function validateMetadataPoint(data: any): data is MetadataPoint {
  return (
    data &&
    typeof data === 'object' &&
    typeof data.type === 'string' &&
    (typeof data.value === 'string' || typeof data.value === 'number' || typeof data.value === 'object') &&
    typeof data.timestamp === 'number' &&
    ['location', 'device', 'behavior', 'network', 'other'].includes(data.category)
  );
}

// Get storage quota usage
async function getStorageQuotaUsage(): Promise<number> {
  return new Promise((resolve) => {
    chrome.storage.local.getBytesInUse(null, (bytes) => {
      if (chrome.runtime.lastError) {
        resolve(0);
      } else {
        // Chrome storage.local quota is typically 5MB (5242880 bytes)
        const quota = 5 * 1024 * 1024;
        resolve(bytes / quota);
      }
    });
  });
}

export async function getMetadataHistory(): Promise<MetadataPoint[]> {
  return new Promise((resolve, reject) => {
    try {
      chrome.storage.local.get([STORAGE_KEY], (result) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          const data = result[STORAGE_KEY];
          if (!data) {
            resolve([]);
            return;
          }

          // Validate and filter invalid entries
          if (Array.isArray(data)) {
            const validData = data.filter(validateMetadataPoint);
            
            // If we filtered out invalid entries, save the cleaned data
            if (validData.length !== data.length) {
              chrome.storage.local.set({ [STORAGE_KEY]: validData }, () => {
                console.warn(`Removed ${data.length - validData.length} invalid metadata entries`);
              });
            }
            
            resolve(validData);
          } else {
            // Invalid data format, reset to empty array
            console.error('Invalid metadata format in storage, resetting');
            chrome.storage.local.set({ [STORAGE_KEY]: [] }, () => {
              resolve([]);
            });
          }
        }
      });
    } catch (error) {
      reject(error);
    }
  });
}

export async function saveMetadataPoint(point: MetadataPoint): Promise<void> {
  return new Promise((resolve, reject) => {
    // Validate point before saving
    if (!validateMetadataPoint(point)) {
      reject(new Error('Invalid metadata point structure'));
      return;
    }

    // Check storage quota
    getStorageQuotaUsage().then((usage) => {
      if (usage > STORAGE_QUOTA_WARNING) {
        console.warn(`Storage quota usage: ${(usage * 100).toFixed(1)}%`);
      }

      getMetadataHistory()
        .then((history) => {
          history.push(point);
          
          // Keep only last MAX_HISTORY points
          if (history.length > MAX_HISTORY) {
            history = history.slice(-MAX_HISTORY);
          }
          
          try {
            chrome.storage.local.set({ [STORAGE_KEY]: history }, () => {
              if (chrome.runtime.lastError) {
                // Check if it's a quota exceeded error
                if (chrome.runtime.lastError.message?.includes('quota')) {
                  // Try to reduce history size
                  const reducedHistory = history.slice(-Math.floor(MAX_HISTORY * 0.8));
                  chrome.storage.local.set({ [STORAGE_KEY]: reducedHistory }, () => {
                    if (chrome.runtime.lastError) {
                      reject(chrome.runtime.lastError);
                    } else {
                      console.warn('Storage quota exceeded, reduced history size');
                      resolve();
                    }
                  });
                } else {
                  reject(chrome.runtime.lastError);
                }
              } else {
                resolve();
              }
            });
          } catch (error) {
            reject(error);
          }
        })
        .catch(reject);
    });
  });
}

export async function clearMetadata(): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      chrome.storage.local.set({ [STORAGE_KEY]: [] }, () => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve();
        }
      });
    } catch (error) {
      reject(error);
    }
  });
}

export async function getMetadataStats(): Promise<{
  total: number;
  byCategory: Record<string, number>;
}> {
  const history = await getMetadataHistory();
  const byCategory: Record<string, number> = {};
  
  history.forEach(point => {
    byCategory[point.category] = (byCategory[point.category] || 0) + 1;
  });
  
  return {
    total: history.length,
    byCategory,
  };
}

