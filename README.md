# Footy - Local Football Community App

A cross-platform React Native application for local football teams and tournaments. Connect with players, teams, and tournaments in your area.

## Features

### 🏃‍♂️ Player Profiles

- Complete player statistics (goals, assists, matches, etc.)
- Position and physical attributes
- Free agent or team player status
- Profile image support

### ⚽ Team Management

- Team creation and management
- Player invitation system
- Team statistics and performance tracking
- Captain and manager roles

### 🏆 Tournament Organization

- Create and manage tournaments
- GPS-based tournament discovery
- Team invitation system
- Tournament rules and entry fees

### 📅 Fixture Management

- Weekly fixture scheduling
- Match results and statistics
- Live match updates
- Venue and referee information

### 🔍 Search & Discovery

- Search for players, teams, and tournaments
- Location-based discovery
- Advanced filtering options

### 📱 Notifications

- Team and tournament invitations
- Match updates and reminders
- Real-time notifications

## Tech Stack

- **React Native** with Expo
- **TypeScript** for type safety
- **React Navigation** for navigation
- **Expo Location** for GPS functionality
- **AsyncStorage** for local data persistence
- **React Context API** for state management

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- iOS Simulator (for iOS development)
- Android Studio (for Android development)

## Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd footy
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start the development server**

   ```bash
   npm start
   ```

4. **Run on device/simulator**
   - For iOS: `npm run ios`
   - For Android: `npm run android`
   - For Web: `npm run web`

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── common/         # Common components
│   ├── forms/          # Form components
│   ├── profile/        # Profile-related components
│   ├── team/           # Team-related components
│   ├── tournament/     # Tournament-related components
│   └── fixture/        # Fixture-related components
├── screens/            # Screen components
│   ├── auth/           # Authentication screens
│   ├── home/           # Home and main screens
│   ├── player/         # Player-related screens
│   ├── team/           # Team-related screens
│   ├── tournament/     # Tournament-related screens
│   └── fixture/        # Fixture-related screens
├── navigation/         # Navigation configuration
├── context/            # React Context providers
├── types/              # TypeScript type definitions
├── services/           # API and external services
├── constants/          # App constants and theme
└── utils/              # Utility functions
```

## Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
EXPO_PUBLIC_API_URL=http://localhost:3000
```

### Location Services

The app requires location permissions to:

- Find nearby tournaments
- Show location-based search results
- Calculate distances

### Image Picker

The app can access the camera and photo library for:

- Player profile pictures
- Team logos
- Tournament images

## API Integration

The app is designed to work with a backend API. Update the `API_BASE_URL` in `src/services/apiService.ts` to point to your backend server.

### Required API Endpoints

- Authentication (login/register)
- Player management
- Team management
- Tournament management
- Fixture management
- Search functionality
- Invitation system

## Features in Detail

### Authentication

- Email/password authentication
- User registration with profile type selection
- Persistent login sessions

### Player Profiles

- Personal information and statistics
- Position and physical attributes
- Match history and performance metrics
- Free agent or team player status

### Team Management

- Team creation and profile management
- Player invitation and management
- Team statistics and performance tracking
- Captain and manager role management

### Tournament System

- Tournament creation and management
- GPS-based discovery of nearby tournaments
- Team registration and invitation system
- Tournament rules and entry fee management

### Fixture Management

- Automatic fixture generation
- Match scheduling and management
- Live score updates
- Match statistics and events

## Development

### Running Tests

```bash
npm test
```

### Building for Production

```bash
# For iOS
expo build:ios

# For Android
expo build:android
```

### Code Style

- TypeScript for type safety
- ESLint for code linting
- Prettier for code formatting

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the development team or create an issue in the repository.

## Roadmap

- [ ] Real-time chat system
- [ ] Video highlights and match recording
- [ ] Advanced statistics and analytics
- [ ] Social features and player connections
- [ ] Tournament streaming
- [ ] Mobile payments integration
- [ ] Multi-language support
