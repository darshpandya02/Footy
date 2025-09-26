import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { colors } from '../constants/theme';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// Main App Screens
import HomeScreen from '../screens/home/HomeScreen';
import PlayerProfileScreen from '../screens/player/PlayerProfileScreen';
import TeamProfileScreen from '../screens/team/TeamProfileScreen';
import TournamentScreen from '../screens/tournament/TournamentScreen';
import TournamentDetailsScreen from '../screens/tournament/TournamentDetailsScreen';
import CreateTournamentScreen from '../screens/tournament/CreateTournamentScreen';
import FixtureScreen from '../screens/fixture/FixtureScreen';
import SearchScreen from '../screens/home/SearchScreen';
import NotificationsScreen from '../screens/home/NotificationsScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>
);

const MainTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color, size }) => {
        let iconName: keyof typeof Ionicons.glyphMap;

        if (route.name === 'Home') {
          iconName = focused ? 'home' : 'home-outline';
        } else if (route.name === 'Tournaments') {
          iconName = focused ? 'trophy' : 'trophy-outline';
        } else if (route.name === 'Fixtures') {
          iconName = focused ? 'calendar' : 'calendar-outline';
        } else if (route.name === 'Profile') {
          iconName = focused ? 'person' : 'person-outline';
        } else {
          iconName = 'help-outline';
        }

        return <Ionicons name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: colors.primary,
      tabBarInactiveTintColor: colors.textSecondary,
      tabBarStyle: {
        backgroundColor: colors.surface,
        borderTopColor: colors.border,
      },
      headerStyle: {
        backgroundColor: colors.primary,
      },
      headerTintColor: colors.surface,
      headerTitleStyle: {
        fontWeight: 'bold',
      },
    })}
  >
    <Tab.Screen 
      name="Home" 
      component={HomeScreen}
      options={{ title: 'Home' }}
    />
    <Tab.Screen 
      name="Tournaments" 
      component={TournamentScreen}
      options={{ title: 'Tournaments' }}
    />
    <Tab.Screen 
      name="Fixtures" 
      component={FixtureScreen}
      options={{ title: 'Fixtures' }}
    />
    <Tab.Screen 
      name="Profile" 
      component={PlayerProfileScreen}
      options={{ title: 'Profile' }}
    />
  </Tab.Navigator>
);

const AppNavigator = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return null; // You can add a loading screen here
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen 
              name="TeamProfile" 
              component={TeamProfileScreen}
              options={{ 
                headerShown: true,
                title: 'Team Profile',
                headerStyle: { backgroundColor: colors.primary },
                headerTintColor: colors.surface,
              }}
            />
            <Stack.Screen 
              name="Search" 
              component={SearchScreen}
              options={{ 
                headerShown: true,
                title: 'Search',
                headerStyle: { backgroundColor: colors.primary },
                headerTintColor: colors.surface,
              }}
            />
            <Stack.Screen 
              name="Notifications" 
              component={NotificationsScreen}
              options={{ 
                headerShown: true,
                title: 'Notifications',
                headerStyle: { backgroundColor: colors.primary },
                headerTintColor: colors.surface,
              }}
            />
            <Stack.Screen 
              name="TournamentDetails" 
              component={TournamentDetailsScreen}
              options={{ 
                headerShown: true,
                title: 'Tournament Details',
                headerStyle: { backgroundColor: colors.primary },
                headerTintColor: colors.surface,
              }}
            />
            <Stack.Screen 
              name="CreateTournament" 
              component={CreateTournamentScreen}
              options={{ 
                headerShown: false,
              }}
            />
          </>
        ) : (
          <Stack.Screen name="Auth" component={AuthStack} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
