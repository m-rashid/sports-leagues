# Sports Leagues Explorer

A responsive React application that displays sports leagues from around the world with filtering capabilities, lazy-loaded badge thumbnails, and detailed league information modals. Built with Material UI for a modern, professional design system and React Query for efficient API caching.

## Features

### Core Functionality
- **League Display**: Shows sports leagues with the following fields:
  - `strLeague` - League name
  - `strSport` - Sport type
  - `strLeagueAlternate` - Alternative league names
- **Search Filtering**: Real-time search by league name or alternative names with search icon
- **Sport Filtering**: Material UI Select dropdown to filter leagues by specific sport types
- **Interactive League Details**: Click on league cards to open detailed information modals
- **Lazy-Loaded Thumbnails**: Badge images load automatically when cards come into view. This is not very valuable for this specific use-case, but may become relevant for larger data-sets with high-resolution images.

## Technology Stack

- **React 18** - Modern React with hooks
- **TypeScript** - Type safety and better developer experience
- **Material UI v7** - Complete design system and component library
- **React Query (TanStack Query)** - Server state management and caching
- **Emotion** - CSS-in-JS styling solution (Material UI dependency)
- **Intersection Observer API** - Native browser API for lazy loading
- **The Sports DB API** - External API for sports data

## Project Structure

```
src/
├── components/
│   ├── SearchBar.tsx
│   ├── SportFilter.tsx  
│   ├── LeagueCard.tsx
│   ├── LeagueGrid.tsx
│   └── LeagueModal.tsx 
├── pages/ 
│   └── HomePage.tsx
├── hooks/ 
│   ├── useDebounce.ts 
│   ├── useLeagueDetails.ts
│   ├── useSeasons.ts
│   ├── useLeagueBadge.ts
│   └── useLazyImage.ts
├── services/
│   └── api.ts
├── lib/
│   └── queryClient.ts
├── theme/ 
│   └── theme.ts
├── constants/
│   └── queryKeys.ts
├── types/
│   └── League.ts
├── App.tsx
└── index.tsx
```

## Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd sports-leagues
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Open [http://localhost:3000](http://localhost:3000) to view the application in your browser.

### Available Scripts

- `npm start` - Runs the app in development mode (with clean console output)
- `npm test` - Launches the test runner
- `npm run build` - Builds the app for production
- `npm run eject` - Ejects from Create React App (one-way operation)

## Architecture Decisions

### Retry strategy
Due to the use of the free-tier API, some of the requests are throttled after breaching the 30 transactions-per-minute limit. This causes a fallback image to be rendered in place of the actual logo, in addition to the event details not loading for throttled requests.  
Strategies such as an exponential backoff retry strategy with longer delays and longer caching have been used in the application. A better approach would be to implement a rate-limiting mechanism such as a request queue.

### Separation of Concerns
- **App.tsx**: Global providers and application setup
- **HomePage.tsx**: Main page logic and UI
- **theme/theme.ts**: Material UI theme configuration
- **lib/queryClient.ts**: React Query client setup
- **constants/queryKeys.ts**: Centralized query keys and cache times

### File Organization
- **Components**: Reusable UI components
- **Pages**: Page-level components
- **Hooks**: Custom React hooks
- **Services**: API integration
- **Types**: TypeScript type definitions
- **Constants**: Application constants
- **Theme**: UI theme configuration
- **Lib**: Library configurations

### Performance optimization
- **Lazy loading**: Lazy loading functionality for badge thumbnails to only load cards when they come into view
- **React Query**: Provides automatic caching, background refetching, error handling, and loading states.

## AI usage
The app was developed with some modern AI-powered development practices.

### AI contributions

**UX**
- Used Figma Wireframe Designer for mockups and ideation

**Code implementation**
- Initial code scaffolding
- Integration of Material UI when migrating from custom CSS styling.
- Performance optimization through efficient prompting via lazy loading and debouncing
  
**Testing**
- Comprehensive test suite across all components, hooks and utility functions.

## Future improvements
- Rate limiting: Due to the use of the free-tier API, some of the requests are throttled causing a fallback image to be rendered. If upgrading to the Premium version is not an option, we could include a rate limiter mechanism with a request queue to reduce the number of requests made to the API by showing appropriate feedback to the user.
- Improved visual design: The app can become more appealing visually with better fallback handling and visual designs.
- Cross-platform expansion: The app was built with a web-first approach and was not tested across different screen sizes.