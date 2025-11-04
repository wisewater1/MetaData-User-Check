import * as React from 'react';
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles/theme.css';
import './popup.css';
import { MetadataPoint } from '../types/metadata';
import { calculateValue, formatCurrency } from '../utils/valueCalculator';
import { getMetadataHistory, clearMetadata } from '../utils/storage';

const Popup: React.FC = () => {
  const [metadata, setMetadata] = useState<MetadataPoint[]>([]);
  const [value, setValue] = useState<{ monthly: number; yearly: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPoints: 0,
    categories: {} as Record<string, number>,
  });

  useEffect(() => {
    let isMounted = true;
    let interval: ReturnType<typeof setInterval> | null = null;

    const safeLoadData = async () => {
      if (!isMounted) return;
      await loadData();
    };

    safeLoadData();
    interval = setInterval(safeLoadData, 2000); // Update every 2 seconds

    return () => {
      isMounted = false;
      if (interval) {
        clearInterval(interval);
      }
    };
  }, []);

  const loadData = async () => {
    try {
      const data = await getMetadataHistory();
      
      // Check if component is still mounted before updating state
      if (typeof window === 'undefined') return;
      
      setMetadata(data);
      
      if (data.length > 0) {
        try {
          const calculatedValue = calculateValue(data);
          setValue({
            monthly: calculatedValue.monthlyValue,
            yearly: calculatedValue.yearlyValue,
          });
        } catch (calcError) {
          console.error('Error calculating value:', calcError);
          setValue(null);
        }

        // Calculate stats with error handling
        try {
          const categories: Record<string, number> = {};
          data.forEach(point => {
            if (point && point.category) {
              categories[point.category] = (categories[point.category] || 0) + 1;
            }
          });
          setStats({
            totalPoints: data.length,
            categories,
          });
        } catch (statsError) {
          console.error('Error calculating stats:', statsError);
          setStats({ totalPoints: data.length, categories: {} });
        }
      } else {
        setValue(null);
        setStats({ totalPoints: 0, categories: {} });
      }
      setLoading(false);
    } catch (error) {
      console.error('Error loading data:', error);
      // Set safe defaults on error
      setMetadata([]);
      setValue(null);
      setStats({ totalPoints: 0, categories: {} });
      setLoading(false);
    }
  };

  const handleClear = async () => {
    if (confirm('Clear all collected metadata?')) {
      try {
        await clearMetadata();
        await loadData();
      } catch (error) {
        console.error('Error clearing metadata:', error);
        alert('Error clearing metadata. Please try again.');
      }
    }
  };

  const handleOpenOptions = () => {
    chrome.runtime.openOptionsPage().catch(console.error);
  };

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, string> = {
      location: '📍',
      device: '💻',
      behavior: '👁️',
      network: '🌐',
      other: '📊',
    };
    return icons[category] || '📊';
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading your data...</p>
      </div>
    );
  }

  return (
    <div className="popup-container">
      <header className="popup-header">
        <h1>
          <span>📊</span>
          See My Data
        </h1>
        <div className="status">
          <span className="status-dot"></span>
          <span>Active</span>
        </div>
      </header>

      <div className="popup-content">
        {/* Value Summary */}
        {value && (
          <div className="value-cards-grid">
            <div className="value-card value-card-primary">
              <div className="value-label">Monthly Value</div>
              <div className="value-amount">{formatCurrency(value.monthly)}</div>
              <div className="value-sublabel">to companies</div>
            </div>
            <div className="value-card value-card-secondary">
              <div className="value-label">Yearly Value</div>
              <div className="value-amount">{formatCurrency(value.yearly)}</div>
              <div className="value-sublabel">estimated</div>
            </div>
          </div>
        )}

        {/* Stats */}
        {stats.totalPoints > 0 && (
          <div className="stats-grid">
            <div className="stat-item">
              <div className="stat-value">{stats.totalPoints}</div>
              <div className="stat-label">Data Points</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{Object.keys(stats.categories).length}</div>
              <div className="stat-label">Categories</div>
            </div>
          </div>
        )}

        {/* Recent Metadata Feed */}
        <div className="metadata-feed">
          <div className="feed-header">
            <h3>Recent Activity</h3>
            <span className="glass-badge">{metadata.length}</span>
          </div>
          {metadata.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">📭</div>
              <p>No metadata collected yet</p>
              <p style={{ fontSize: '0.75rem', opacity: 0.7, marginTop: '8px' }}>
                Start browsing to see your data
              </p>
            </div>
          ) : (
            <div className="metadata-list">
              {metadata.slice(-10).reverse().map((point, idx) => (
                <div key={`${point.timestamp}-${point.type}-${idx}`} className="metadata-item">
                  <div className="metadata-icon">{getCategoryIcon(point.category)}</div>
                  <div className="metadata-content">
                    <div className="metadata-type">{point.type}</div>
                    <div className="metadata-value">
                      {(() => {
                        try {
                          if (typeof point.value === 'object' && point.value !== null) {
                            const str = JSON.stringify(point.value);
                            return str.length > 50 ? str.substring(0, 50) + '...' : str;
                          }
                          const str = String(point.value || '');
                          return str.length > 50 ? str.substring(0, 50) + '...' : str;
                        } catch (e) {
                          return '[Unable to display]';
                        }
                      })()}
                    </div>
                    <div className="metadata-time">
                      {point.timestamp && !isNaN(point.timestamp)
                        ? new Date(point.timestamp).toLocaleTimeString()
                        : 'Invalid time'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="popup-actions">
          <button className="glass-button glass-button-secondary" onClick={handleOpenOptions}>
            ⚙️ Settings
          </button>
          <button className="glass-button glass-button-primary" onClick={loadData}>
            🔄 Refresh
          </button>
          {metadata.length > 0 && (
            <button className="glass-button" onClick={handleClear} style={{ background: 'rgba(239, 68, 68, 0.2)', borderColor: 'rgba(239, 68, 68, 0.3)' }}>
              🗑️ Clear
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// Initialize React
const container = document.getElementById('popup-root');
if (container) {
  const root = createRoot(container);
  root.render(<Popup />);
}

