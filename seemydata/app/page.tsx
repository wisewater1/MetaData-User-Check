'use client';

import React, { useEffect, useState } from 'react';
import MetadataDashboard from '@/components/MetadataDashboard';
import { MetadataCollector } from '@/utils/metadataCollector';

export default function Home() {
  const [collector, setCollector] = useState<MetadataCollector | null>(null);

  useEffect(() => {
    // Initialize collector
    const newCollector = new MetadataCollector();
    setCollector(newCollector);
    
    // Initial collection
    newCollector.collectAll();

    return () => {
      // Cleanup
      newCollector.stopLocationTracking();
    };
  }, []);

  if (!collector) {
    return (
      <div className="loading">
        <div className="spinner"></div>
        <p>Initializing metadata collector...</p>
        <style jsx>{`
          .loading {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
          }
          .spinner {
            width: 50px;
            height: 50px;
            border: 4px solid rgba(255, 255, 255, 0.3);
            border-top-color: white;
            border-radius: 50%;
            animation: spin 1s linear infinite;
          }
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
          p {
            margin-top: 1rem;
            font-size: 1.1rem;
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <h1 className="title">
            <span className="icon">📊</span>
            See My Data
          </h1>
          <p className="subtitle">
            Real-time personal metadata dashboard • See what your data is worth to companies
          </p>
        </div>
      </header>

      <main>
        <MetadataDashboard collector={collector} />
      </main>

      <footer className="footer">
        <p>
          Your data is processed locally in your browser. Nothing is sent to external servers.
        </p>
        <p className="disclaimer">
          Estimated values are based on market rates for data brokers. Actual values may vary.
        </p>
      </footer>

      <style jsx global>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
            'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
            sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          background: #f9fafb;
          color: #1f2937;
        }

        .app {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
        }

        .header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 3rem 2rem;
          text-align: center;
          box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
        }

        .header-content {
          max-width: 1200px;
          margin: 0 auto;
        }

        .title {
          font-size: 3rem;
          font-weight: 700;
          margin-bottom: 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 1rem;
        }

        .icon {
          font-size: 3rem;
        }

        .subtitle {
          font-size: 1.2rem;
          opacity: 0.95;
          max-width: 600px;
          margin: 0 auto;
        }

        main {
          flex: 1;
          padding: 2rem 0;
        }

        .footer {
          background: white;
          padding: 2rem;
          text-align: center;
          color: #6b7280;
          border-top: 1px solid #e5e7eb;
          margin-top: 4rem;
        }

        .footer p {
          margin-bottom: 0.5rem;
        }

        .disclaimer {
          font-size: 0.85rem;
          opacity: 0.8;
        }

        /* Scrollbar styling */
        ::-webkit-scrollbar {
          width: 10px;
        }

        ::-webkit-scrollbar-track {
          background: #f1f1f1;
        }

        ::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 5px;
        }

        ::-webkit-scrollbar-thumb:hover {
          background: #555;
        }
      `}</style>
    </div>
  );
}

