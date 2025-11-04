import * as React from 'react';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/theme.css';
import './options.css';
import { getMetadataHistory, clearMetadata, getMetadataStats } from '../utils/storage';
import { formatCurrency } from '../utils/valueCalculator';

const Options: React.FC = () => {
  const [stats, setStats] = useState({ total: 0, byCategory: {} as Record<string, number> });
  const [settings, setSettings] = useState({
    autoCollect: true,
    showNotifications: true,
    locationTracking: false,
    backendUrl: '',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const metadataStats = await getMetadataStats();
      setStats(metadataStats);
    } catch (error) {
      console.error('Error loading metadata stats:', error);
      setStats({ total: 0, byCategory: {} });
    }
    
    // Load settings (use local storage as fallback if sync fails)
    chrome.storage.sync.get(['settings'], (result) => {
      if (chrome.runtime.lastError) {
        console.warn('Error loading settings from sync, trying local:', chrome.runtime.lastError);
        // Fallback to local storage
        chrome.storage.local.get(['settings'], (localResult) => {
          if (chrome.runtime.lastError) {
            console.error('Error loading settings from local:', chrome.runtime.lastError);
          } else if (localResult.settings) {
            setSettings({ ...settings, ...localResult.settings });
          }
          setLoading(false);
        });
      } else if (result.settings) {
        setSettings({ ...settings, ...result.settings });
        setLoading(false);
      } else {
        setLoading(false);
      }
    });
  };

  const handleSettingChange = (key: string, value: any) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    
    // Try sync storage first, fallback to local if quota exceeded
    chrome.storage.sync.set({ settings: newSettings }, () => {
      if (chrome.runtime.lastError) {
        // If sync quota exceeded, use local storage
        if (chrome.runtime.lastError.message?.includes('quota')) {
          console.warn('Sync storage quota exceeded, using local storage');
          chrome.storage.local.set({ settings: newSettings }, () => {
            if (chrome.runtime.lastError) {
              console.error('Error saving settings to local:', chrome.runtime.lastError);
            }
          });
        } else {
          console.error('Error saving settings:', chrome.runtime.lastError);
        }
      }
    });
  };

  const handleExport = async () => {
    try {
      const history = await getMetadataHistory();
      
      // Check if data is too large (warn user)
      const dataStr = JSON.stringify(history, null, 2);
      const sizeInMB = new Blob([dataStr]).size / (1024 * 1024);
      
      if (sizeInMB > 10) {
        if (!confirm(`Export file will be ${sizeInMB.toFixed(2)}MB. This may take a while. Continue?`)) {
          return;
        }
      }
      
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `metadata-export-${Date.now()}.json`;
      link.style.display = 'none';
      document.body.appendChild(link);
      
      try {
        link.click();
        // Small delay before cleanup to ensure download starts
        setTimeout(() => {
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        }, 100);
      } catch (clickError) {
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        throw clickError;
      }
    } catch (error) {
      console.error('Error exporting data:', error);
      alert('Error exporting data. Please try again.');
    }
  };

  const handleClear = async () => {
    if (confirm('Are you sure you want to clear all collected metadata? This cannot be undone.')) {
      try {
        await clearMetadata();
        await loadData();
        alert('All metadata has been cleared.');
      } catch (error) {
        console.error('Error clearing metadata:', error);
        alert('Error clearing metadata. Please try again.');
      }
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="options-container">
      <header className="options-header">
        <h1>📊 See My Data</h1>
        <p>Settings & Configuration</p>
      </header>

      <div className="options-content">
        <div className="options-main">
          {/* Data Statistics */}
          <div className="settings-section">
            <h2>Data Statistics</h2>
            <div className="data-stats">
              <div className="stat-card">
                <div className="stat-card-value">{stats.total}</div>
                <div className="stat-card-label">Total Data Points</div>
              </div>
              {Object.entries(stats.byCategory).map(([category, count]) => (
                <div key={category} className="stat-card">
                  <div className="stat-card-value">{count}</div>
                  <div className="stat-card-label">{category}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Collection Settings */}
          <div className="settings-section">
            <h2>Collection Settings</h2>
            <div className="setting-item">
              <div className="setting-label">
                <h3>Auto-Collect Metadata</h3>
                <p>Automatically collect metadata as you browse</p>
              </div>
              <div className="setting-control">
                <div
                  className={`toggle-switch ${settings.autoCollect ? 'active' : ''}`}
                  onClick={() => handleSettingChange('autoCollect', !settings.autoCollect)}
                ></div>
              </div>
            </div>

            <div className="setting-item">
              <div className="setting-label">
                <h3>Location Tracking</h3>
                <p>Collect location data (requires permission)</p>
              </div>
              <div className="setting-control">
                <div
                  className={`toggle-switch ${settings.locationTracking ? 'active' : ''}`}
                  onClick={() => handleSettingChange('locationTracking', !settings.locationTracking)}
                ></div>
              </div>
            </div>

            <div className="setting-item">
              <div className="setting-label">
                <h3>Show Notifications</h3>
                <p>Receive notifications for important events</p>
              </div>
              <div className="setting-control">
                <div
                  className={`toggle-switch ${settings.showNotifications ? 'active' : ''}`}
                  onClick={() => handleSettingChange('showNotifications', !settings.showNotifications)}
                ></div>
              </div>
            </div>
          </div>

          {/* Backend Settings */}
          <div className="settings-section">
            <h2>Backend Integration</h2>
            <div className="setting-item">
              <div className="setting-label">
                <h3>Backend API URL</h3>
                <p>Optional Crystal backend for advanced analytics</p>
              </div>
              <div className="setting-control">
                <input
                  type="text"
                  className="glass-input"
                  value={settings.backendUrl}
                  onChange={(e) => handleSettingChange('backendUrl', e.target.value)}
                  placeholder="http://localhost:3001"
                  style={{ width: '300px' }}
                />
              </div>
            </div>
          </div>

          {/* Data Export */}
          <div className="export-section">
            <h2>Export Data</h2>
            <p style={{ opacity: 0.8, marginBottom: '16px' }}>
              Export your collected metadata as JSON file
            </p>
            <div className="export-buttons">
              <button className="glass-button glass-button-primary" onClick={handleExport}>
                📥 Export JSON
              </button>
            </div>
          </div>

          {/* Clear Data */}
          <div className="clear-data-section">
            <h2>⚠️ Clear All Data</h2>
            <p>
              Permanently delete all collected metadata. This action cannot be undone.
            </p>
            <button className="glass-button clear-data-button" onClick={handleClear}>
              🗑️ Clear All Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Initialize React
const container = document.getElementById('options-root');
if (container) {
  const root = createRoot(container);
  root.render(<Options />);
}

