import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { LocationService } from '../../services/locationService';
import { apiService } from '../../services/apiService';
import { colors, spacing, borderRadius } from '../../constants/theme';
import { Player, Team, Tournament, Location as LocationType } from '../../types';

interface HomeScreenProps {
  navigation: any;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [location, setLocation] = useState<LocationType | null>(null);
  const [nearbyTournaments, setNearbyTournaments] = useState<Tournament[]>([]);
  const [upcomingFixtures, setUpcomingFixtures] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      await getCurrentLocation();
      await loadNearbyTournaments();
      await loadUpcomingFixtures();
    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = async () => {
    try {
      const currentLocation = await LocationService.getCurrentLocation();
      setLocation(currentLocation);
    } catch (error) {
      Alert.alert('Location Error', 'Unable to get your location. Some features may not work properly.');
    }
  };

  const loadNearbyTournaments = async () => {
    try {
      if (location) {
        const tournaments = await LocationService.getNearbyTournaments(location, 50);
        setNearbyTournaments(tournaments);
      }
    } catch (error) {
      console.error('Error loading nearby tournaments:', error);
    }
  };

  const loadUpcomingFixtures = async () => {
    try {
      const fixtures = await apiService.getFixtures();
      setUpcomingFixtures(fixtures.slice(0, 5)); // Show next 5 fixtures
    } catch (error) {
      console.error('Error loading fixtures:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInitialData();
    setRefreshing(false);
  };

  const renderWelcomeSection = () => (
    <View style={styles.welcomeSection}>
      <Text style={styles.welcomeText}>
        Welcome back, {user?.name || 'Player'}! 👋
      </Text>
      <Text style={styles.subtitle}>
        Ready for some football action?
      </Text>
    </View>
  );

  const renderQuickActions = () => (
    <View style={styles.quickActionsSection}>
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.quickActionsGrid}>
        <TouchableOpacity 
          style={styles.quickActionCard}
          onPress={() => navigation.navigate('Search')}
        >
          <Ionicons name="search" size={24} color={colors.primary} />
          <Text style={styles.quickActionText}>Find Teams</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.quickActionCard}
          onPress={() => navigation.navigate('Tournaments')}
        >
          <Ionicons name="trophy" size={24} color={colors.primary} />
          <Text style={styles.quickActionText}>Tournaments</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.quickActionCard}
          onPress={() => navigation.navigate('Fixtures')}
        >
          <Ionicons name="calendar" size={24} color={colors.primary} />
          <Text style={styles.quickActionText}>Fixtures</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.quickActionCard}
          onPress={() => navigation.navigate('Notifications')}
        >
          <Ionicons name="notifications" size={24} color={colors.primary} />
          <Text style={styles.quickActionText}>Notifications</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderNearbyTournaments = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Nearby Tournaments</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Tournaments')}>
          <Text style={styles.seeAllText}>See All</Text>
        </TouchableOpacity>
      </View>
      
      {nearbyTournaments.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {nearbyTournaments.map((tournament) => (
            <TouchableOpacity
              key={tournament.id}
              style={styles.tournamentCard}
              onPress={() => navigation.navigate('TournamentDetails', { tournamentId: tournament.id })}
            >
              <Text style={styles.tournamentName}>{tournament.tournamentName}</Text>
              <Text style={styles.tournamentLocation}>{tournament.location.city}</Text>
              <Text style={styles.tournamentDistance}>
                {tournament.distance?.toFixed(1)} km away
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="trophy-outline" size={48} color={colors.textSecondary} />
          <Text style={styles.emptyStateText}>No nearby tournaments found</Text>
        </View>
      )}
    </View>
  );

  const renderUpcomingFixtures = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Upcoming Fixtures</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Fixtures')}>
          <Text style={styles.seeAllText}>See All</Text>
        </TouchableOpacity>
      </View>
      
      {upcomingFixtures.length > 0 ? (
        upcomingFixtures.map((fixture) => (
          <TouchableOpacity
            key={fixture.id}
            style={styles.fixtureCard}
            onPress={() => navigation.navigate('FixtureDetails', { fixtureId: fixture.id })}
          >
            <View style={styles.fixtureTeams}>
              <Text style={styles.teamName}>{fixture.homeTeam?.name || 'TBD'}</Text>
              <Text style={styles.vsText}>vs</Text>
              <Text style={styles.teamName}>{fixture.awayTeam?.name || 'TBD'}</Text>
            </View>
            <Text style={styles.fixtureDate}>
              {new Date(fixture.scheduledDate).toLocaleDateString()}
            </Text>
            <Text style={styles.fixtureVenue}>{fixture.venue}</Text>
          </TouchableOpacity>
        ))
      ) : (
        <View style={styles.emptyState}>
          <Ionicons name="calendar-outline" size={48} color={colors.textSecondary} />
          <Text style={styles.emptyStateText}>No upcoming fixtures</Text>
        </View>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {renderWelcomeSection()}
      {renderQuickActions()}
      {renderNearbyTournaments()}
      {renderUpcomingFixtures()}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  welcomeSection: {
    padding: spacing.lg,
    backgroundColor: colors.primary,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.surface,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: colors.surface,
    opacity: 0.9,
  },
  quickActionsSection: {
    padding: spacing.lg,
  },
  section: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
  },
  seeAllText: {
    fontSize: 16,
    color: colors.primary,
    fontWeight: '600',
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickActionCard: {
    width: '48%',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    marginBottom: spacing.md,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  quickActionText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
    marginTop: spacing.xs,
  },
  tournamentCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginRight: spacing.md,
    width: 200,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  tournamentName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  tournamentLocation: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  tournamentDistance: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
  },
  fixtureCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  fixtureTeams: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  teamName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    flex: 1,
  },
  vsText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginHorizontal: spacing.sm,
  },
  fixtureDate: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  fixtureVenue: {
    fontSize: 12,
    color: colors.primary,
  },
  emptyState: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyStateText: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
});

export default HomeScreen;
