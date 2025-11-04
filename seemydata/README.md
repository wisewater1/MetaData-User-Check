# See My Data 📊

A real-time personal metadata dashboard that shows you what data is being collected about you and calculates its value to companies.

## Features

- **Real-time Metadata Collection**: Automatically collects device info, location (with permission), browsing behavior, and network data
- **Value Calculator**: Shows estimated monthly/yearly value of your data to companies
- **Data Breakdown**: Detailed view of each data type with buyers and use cases
- **Beautiful UI**: Modern, responsive design with real-time updates
- **Privacy-First**: All processing happens locally in your browser - nothing is sent to external servers

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Building for Production

```bash
npm run build
npm start
```

## How It Works

1. **Metadata Collection**: The app collects various metadata points in real-time:
   - Device information (platform, user agent, screen resolution, timezone)
   - Location data (with user permission)
   - Browsing behavior (page views, referrers, session data)
   - Network information (connection type, bandwidth)

2. **Value Calculation**: Each data type is assigned a market value based on:
   - Demand level (low, medium, high, premium)
   - Common buyers (ad networks, analytics companies, etc.)
   - Use cases (targeting, profiling, optimization)

3. **Real-time Updates**: The dashboard updates automatically every 5 seconds with new metadata

## Privacy

- **Client-side mode**: All data processing happens locally in your browser (default)
- **Backend mode**: Optional backend provides advanced analytics (data sent only if backend is enabled)
- Location tracking requires explicit user permission
- You can clear collected data at any time

## Backend API (Optional)

The app includes a high-performance Crystal backend for advanced features:

- **Fast data processing**: 10-100x faster than browser JavaScript
- **Advanced analytics**: Pattern detection, anomaly detection
- **Data export parsing**: Handle large Meta/Google export files
- **Scalable**: Handle multiple users concurrently

See `backend/README.md` for setup and `backend/INTEGRATION.md` for integration guide.

## Technology Stack

### Frontend
- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **CSS-in-JS** - Styled components

### Backend (Optional)
- **Crystal** - High-performance backend API
- **Kemal** - Web framework
- See `backend/README.md` for setup instructions

## Data Types & Values

The app estimates values based on market rates for data brokers:

- **Location Data**: $2.50/month (high demand)
- **Device Info**: $0.30-$0.75/month (medium demand)
- **Browsing Behavior**: $0.10-$1.20/month (low to high demand)
- **Network Data**: $0.60/month (medium demand)

*Note: These are estimated values. Actual market rates may vary.*

## License

MIT

## Contributing

Contributions are welcome! Feel free to open issues or submit pull requests.

