# Frontend-Backend Integration Guide

This guide explains how to connect the Next.js frontend to the Crystal backend.

## Quick Start

1. **Start the Crystal backend:**
```bash
cd backend
shards install
crystal run src/metadata_api.cr
```

2. **Update frontend environment:**
Create `.env.local` in the project root:
```
NEXT_PUBLIC_API_URL=http://localhost:3001
```

3. **Start the frontend:**
```bash
npm run dev
```

## Using the Backend API

The frontend now has an API client at `utils/api.ts`. You can use it in your components:

### Example: Enhanced Value Calculation

```typescript
import { calculateValue, analyzeMetadata } from '@/utils/api';

// In your component
const [backendValue, setBackendValue] = useState(null);
const [analysis, setAnalysis] = useState(null);

useEffect(() => {
  if (metadata.length > 0) {
    // Use backend for advanced calculations
    calculateValue(metadata).then(setBackendValue);
    analyzeMetadata(metadata).then(setAnalysis);
  }
}, [metadata]);
```

### Fallback to Client-Side

The frontend will automatically fall back to client-side calculation if the backend is unavailable:

```typescript
import { calculateValue, checkBackendHealth } from '@/utils/api';

const useBackend = await checkBackendHealth();
if (useBackend) {
  // Use backend
  const result = await calculateValue(metadata);
} else {
  // Fallback to client-side
  const result = calculateMetadataValue(metadata);
}
```

## API Endpoints Reference

### POST /api/v1/value/calculate
Calculate the value of metadata.

**Request:**
```json
{
  "metadata": [
    {
      "type": "location",
      "value": {...},
      "timestamp": 1234567890,
      "category": "location"
    }
  ]
}
```

**Response:**
```json
{
  "monthly_value": 5.25,
  "yearly_value": 63.00,
  "breakdown": [...],
  "top_buyers": [...]
}
```

### POST /api/v1/metadata/analyze
Analyze metadata for patterns and insights.

**Response:**
```json
{
  "total_points": 150,
  "categories": {...},
  "patterns": [...],
  "insights": [...],
  "anomalies": [...]
}
```

### POST /api/v1/parse/export
Parse data export files.

**Request:**
```json
{
  "source": "meta",
  "export_data": {...}
}
```

## Benefits of Using Backend

1. **Performance**: 10-100x faster for large datasets
2. **Advanced Analytics**: Pattern detection, anomaly detection
3. **Data Export Parsing**: Handle large files efficiently
4. **Scalability**: Handle multiple users concurrently

## Deployment

### Backend (Crystal)
- Deploy to any server with Crystal installed
- Or use Docker: `docker build -t metadata-api .`
- Recommended: Use a process manager like systemd or PM2

### Frontend (Next.js)
- Deploy to Vercel, Netlify, or any Node.js host
- Set `NEXT_PUBLIC_API_URL` environment variable
- Point to your backend URL

## Development Tips

1. **Backend runs on port 3001** by default
2. **Frontend runs on port 3000** by default
3. **CORS is enabled** on the backend for development
4. **Use browser DevTools** to see API calls

## Troubleshooting

### Backend not connecting?
- Check if backend is running: `curl http://localhost:3001/health`
- Verify `NEXT_PUBLIC_API_URL` in `.env.local`
- Check browser console for CORS errors

### Slow responses?
- Backend should be very fast. If slow, check:
  - Is it running in release mode? (`crystal build --release`)
  - Are there network issues?
  - Is the data size very large?

### CORS errors?
- Backend includes CORS middleware
- Check that `allow_origin: "*"` is set in backend
- Verify the frontend URL matches CORS settings

