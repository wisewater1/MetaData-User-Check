'use client';

import React, { useEffect, useState } from 'react';
import { MetadataCollector, MetadataPoint } from '@/utils/metadataCollector';
import { calculateMetadataValue, formatCurrency, getDemandLevelColor, TotalValue } from '@/utils/valueCalculator';

interface MetadataDashboardProps {
  collector: MetadataCollector;
}

export default function MetadataDashboard({ collector }: MetadataDashboardProps) {
  const [metadata, setMetadata] = useState<MetadataPoint[]>([]);
  const [value, setValue] = useState<TotalValue | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    // Initial collection
    collector.collectAll().then(setMetadata);

    // Set up real-time updates
    collector.setUpdateCallback((newMetadata: MetadataPoint[]) => {
      setMetadata(newMetadata);
    });

    // Auto-refresh every 5 seconds
    const interval = setInterval(() => {
      if (autoRefresh) {
        collector.collectBrowsingBehavior();
      }
    }, 5000);

    return () => {
      clearInterval(interval);
    };
  }, [collector, autoRefresh]);

  useEffect(() => {
    if (metadata.length > 0) {
      setValue(calculateMetadataValue(metadata));
    }
  }, [metadata]);

  const handleStartTracking = async () => {
    const success = collector.startLocationTracking();
    setIsTracking(success);
    await collector.collectAll();
  };

  const handleStopTracking = () => {
    collector.stopLocationTracking();
    setIsTracking(false);
  };

  const handleRefresh = async () => {
    await collector.collectAll();
  };

  const handleClear = () => {
    collector.clearHistory();
    setMetadata([]);
    setValue(null);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'location':
        return '📍';
      case 'device':
        return '💻';
      case 'behavior':
        return '👁️';
      case 'network':
        return '🌐';
      default:
        return '📊';
    }
  };

  return (
    <div className="dashboard">
      {/* Header Controls */}
      <div className="controls">
        <div className="control-group">
          <button
            onClick={handleStartTracking}
            disabled={isTracking}
            className="btn btn-primary"
          >
            {isTracking ? '📍 Tracking Active' : '📍 Start Location Tracking'}
          </button>
          {isTracking && (
            <button onClick={handleStopTracking} className="btn btn-secondary">
              Stop Tracking
            </button>
          )}
        </div>
        <div className="control-group">
          <button onClick={handleRefresh} className="btn btn-secondary">
            🔄 Refresh Data
          </button>
          <button onClick={handleClear} className="btn btn-danger">
            🗑️ Clear
          </button>
        </div>
        <label className="toggle">
          <input
            type="checkbox"
            checked={autoRefresh}
            onChange={(e) => setAutoRefresh(e.target.checked)}
          />
          <span>Auto-refresh (5s)</span>
        </label>
      </div>

      {/* Value Summary */}
      {value && (
        <div className="value-summary">
          <div className="value-card primary">
            <div className="value-label">Monthly Value</div>
            <div className="value-amount">{formatCurrency(value.monthlyValue)}</div>
            <div className="value-sublabel">to companies</div>
          </div>
          <div className="value-card secondary">
            <div className="value-label">Yearly Value</div>
            <div className="value-amount">{formatCurrency(value.yearlyValue)}</div>
            <div className="value-sublabel">estimated</div>
          </div>
          <div className="value-card stats">
            <div className="value-label">Data Points</div>
            <div className="value-amount">{metadata.length}</div>
            <div className="value-sublabel">collected</div>
          </div>
        </div>
      )}

      {/* Top Buyers */}
      {value && value.topBuyers.length > 0 && (
        <div className="section">
          <h2>Top Data Buyers</h2>
          <div className="buyers-list">
            {value.topBuyers.map((buyer, idx) => (
              <div key={idx} className="buyer-tag">
                {buyer}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Value Breakdown */}
      {value && value.breakdown.length > 0 && (
        <div className="section">
          <h2>Data Value Breakdown</h2>
          <div className="breakdown-grid">
            {value.breakdown.map((item, idx) => (
              <div key={idx} className="breakdown-card">
                <div className="breakdown-header">
                  <span className="category-icon">{getCategoryIcon(item.category)}</span>
                  <div className="breakdown-title">
                    <div className="data-type">{item.dataType}</div>
                    <div className="data-category">{item.category}</div>
                  </div>
                  <div className="data-value">{formatCurrency(item.estimatedValue)}</div>
                </div>
                <div className="breakdown-body">
                  <div className="demand-badge" style={{ backgroundColor: getDemandLevelColor(item.demandLevel) + '20', color: getDemandLevelColor(item.demandLevel) }}>
                    {item.demandLevel.toUpperCase()} DEMAND
                  </div>
                  <div className="buyers-list-small">
                    <strong>Buyers:</strong> {item.buyers.slice(0, 3).join(', ')}
                    {item.buyers.length > 3 && ` +${item.buyers.length - 3} more`}
                  </div>
                  <div className="use-cases">
                    <strong>Used for:</strong> {item.useCases.join(', ')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Real-time Metadata Feed */}
      <div className="section">
        <h2>Real-time Metadata Feed</h2>
        <div className="metadata-feed">
          {metadata.length === 0 ? (
            <div className="empty-state">
              No metadata collected yet. Click "Refresh Data" to start collecting.
            </div>
          ) : (
            <div className="metadata-list">
              {metadata.slice(-20).reverse().map((point, idx) => (
                <div key={idx} className="metadata-item">
                  <div className="metadata-icon">{getCategoryIcon(point.category)}</div>
                  <div className="metadata-content">
                    <div className="metadata-type">{point.type}</div>
                    <div className="metadata-value">
                      {typeof point.value === 'object'
                        ? JSON.stringify(point.value)
                        : String(point.value)}
                    </div>
                    <div className="metadata-time">
                      {new Date(point.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        .dashboard {
          padding: 2rem;
          max-width: 1400px;
          margin: 0 auto;
        }

        .controls {
          display: flex;
          gap: 1rem;
          align-items: center;
          flex-wrap: wrap;
          margin-bottom: 2rem;
          padding: 1.5rem;
          background: white;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .control-group {
          display: flex;
          gap: 0.5rem;
        }

        .btn {
          padding: 0.75rem 1.5rem;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          font-size: 0.9rem;
        }

        .btn-primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }

        .btn-primary:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }

        .btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-secondary {
          background: #f3f4f6;
          color: #374151;
        }

        .btn-secondary:hover {
          background: #e5e7eb;
        }

        .btn-danger {
          background: #ef4444;
          color: white;
        }

        .btn-danger:hover {
          background: #dc2626;
        }

        .toggle {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          cursor: pointer;
          margin-left: auto;
        }

        .toggle input {
          cursor: pointer;
        }

        .value-summary {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .value-card {
          padding: 2rem;
          border-radius: 16px;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
          text-align: center;
          transition: transform 0.2s;
        }

        .value-card:hover {
          transform: translateY(-4px);
        }

        .value-card.primary {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }

        .value-card.secondary {
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
          color: white;
        }

        .value-card.stats {
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
          color: white;
        }

        .value-label {
          font-size: 0.9rem;
          opacity: 0.9;
          margin-bottom: 0.5rem;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .value-amount {
          font-size: 2.5rem;
          font-weight: 700;
          margin-bottom: 0.25rem;
        }

        .value-sublabel {
          font-size: 0.85rem;
          opacity: 0.8;
        }

        .section {
          margin-bottom: 3rem;
          background: white;
          padding: 2rem;
          border-radius: 12px;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        }

        .section h2 {
          margin: 0 0 1.5rem 0;
          color: #1f2937;
          font-size: 1.5rem;
        }

        .buyers-list {
          display: flex;
          flex-wrap: wrap;
          gap: 0.75rem;
        }

        .buyer-tag {
          padding: 0.5rem 1rem;
          background: #f3f4f6;
          border-radius: 20px;
          font-size: 0.9rem;
          color: #374151;
          font-weight: 500;
        }

        .breakdown-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 1.5rem;
        }

        .breakdown-card {
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 1.5rem;
          transition: all 0.2s;
        }

        .breakdown-card:hover {
          border-color: #667eea;
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
        }

        .breakdown-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .category-icon {
          font-size: 2rem;
        }

        .breakdown-title {
          flex: 1;
        }

        .data-type {
          font-weight: 600;
          color: #1f2937;
          font-size: 1rem;
        }

        .data-category {
          font-size: 0.85rem;
          color: #6b7280;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .data-value {
          font-size: 1.25rem;
          font-weight: 700;
          color: #667eea;
        }

        .breakdown-body {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .demand-badge {
          display: inline-block;
          padding: 0.25rem 0.75rem;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 600;
          width: fit-content;
        }

        .buyers-list-small,
        .use-cases {
          font-size: 0.85rem;
          color: #4b5563;
          line-height: 1.5;
        }

        .buyers-list-small strong,
        .use-cases strong {
          color: #1f2937;
        }

        .metadata-feed {
          max-height: 600px;
          overflow-y: auto;
        }

        .empty-state {
          text-align: center;
          padding: 3rem;
          color: #6b7280;
        }

        .metadata-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .metadata-item {
          display: flex;
          gap: 1rem;
          padding: 1rem;
          background: #f9fafb;
          border-radius: 8px;
          border-left: 4px solid #667eea;
          transition: all 0.2s;
        }

        .metadata-item:hover {
          background: #f3f4f6;
          transform: translateX(4px);
        }

        .metadata-icon {
          font-size: 1.5rem;
        }

        .metadata-content {
          flex: 1;
        }

        .metadata-type {
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 0.25rem;
        }

        .metadata-value {
          color: #4b5563;
          font-size: 0.9rem;
          margin-bottom: 0.25rem;
          word-break: break-all;
        }

        .metadata-time {
          font-size: 0.75rem;
          color: #9ca3af;
        }
      `}</style>
    </div>
  );
}

