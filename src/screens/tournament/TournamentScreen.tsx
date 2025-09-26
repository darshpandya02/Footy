import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { LocationService } from '../../services/locationService';
import { apiService } from '../../services/apiService';
import { colors, spacing, borderRadius } from '../../constants/theme';
import { Tournament, Location as LocationType } from '../../types';

interface TournamentScreenProps {
  navigation: any;
}

const TournamentScreen: React.FC<TournamentScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [filteredTournaments, setFilteredTournaments] = useState<Tournament[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'nearby' | 'upcoming' | 'ongoing'>('all');
  const [location, setLocation] = useState<LocationType | null>(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    filterTournaments();
  }, [tournaments, searchQuery, selectedFilter]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      await getCurrentLocation();
      await loadTournaments();
    } catch (error) {
      console.error('Error loading initial data:', error);
      Alert.alert('Error', 'Failed to load tournaments');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocation = async () => {
    try {
      const currentLocation = await LocationService.getCurrentLocation();
      setLocation(currentLocation);
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const loadTournaments = async () => {
    try {
      let tournamentsData: Tournament[];
      
      if (location) {
        tournamentsData = await apiService.getTournaments({
          latitude: location.latitude,
          longitude: location.longitude,
          radius: 50,
        });
      } else {
        tournamentsData = await apiService.getTournaments();
      }
      
      setTournaments(tournamentsData);
    } catch (error) {
      console.error('Error loading tournaments:', error);
      // For demo purposes, use mock data
      setTournaments(getMockTournaments());
    }
  };

  const getMockTournaments = (): Tournament[] => [
    {
      id: '1',
      email: 'tournament1@example.com',
      name: 'Local Championship',
      profileType: 'Tournament',
      createdAt: new Date(),
      updatedAt: new Date(),
      tournamentName: 'Local Championship',
      description: 'A competitive tournament for local teams',
      startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      location: {
        latitude: 40.7128,
        longitude: -74.0060,
        address: '123 Main St',
        city: 'New York',
        country: 'USA',
      },
      maxTeams: 16,
      currentTeams: 8,
      teams: [],
      fixtures: [],
      status: 'upcoming',
      prize: '$1000',
      entryFee: 50,
      rules: ['11v11', '90 minutes', 'No offside'],
      organizerId: 'org1',
      isPublic: true,
    },
    {
      id: '2',
      email: 'tournament2@example.com',
      name: 'Weekend League',
      profileType: 'Tournament',
      createdAt: new Date(),
      updatedAt: new Date(),
      tournamentName: 'Weekend League',
      description: 'Weekly tournament for weekend warriors',
      startDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      location: {
        latitude: 40.7589,
        longitude: -73.9851,
        address: '456 Oak Ave',
        city: 'New York',
        country: 'USA',
      },
      maxTeams: 8,
      currentTeams: 6,
      teams: [],
      fixtures: [],
      status: 'ongoing',
      prize: '$500',
      entryFee: 25,
      rules: ['7v7', '60 minutes', 'Rolling subs'],
      organizerId: 'org2',
      isPublic: true,
    },
  ];

  const filterTournaments = () => {
    let filtered = [...tournaments];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(tournament =>
        tournament.tournamentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        tournament.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    switch (selectedFilter) {
      case 'nearby':
        // Sort by distance (mock implementation)
        filtered = filtered.sort((a, b) => {
          const distanceA = location ? LocationService.calculateDistance(
            location.latitude, location.longitude,
            a.location.latitude, a.location.longitude
          ) : 0;
          const distanceB = location ? LocationService.calculateDistance(
            location.latitude, location.longitude,
            b.location.latitude, b.location.longitude
          ) : 0;
          return distanceA - distanceB;
        });
        break;
      case 'upcoming':
        filtered = filtered.filter(t => t.status === 'upcoming');
        break;
      case 'ongoing':
        filtered = filtered.filter(t => t.status === 'ongoing');
        break;
    }

    setFilteredTournaments(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInitialData();
    setRefreshing(false);
  };

  const handleJoinTournament = async (tournamentId: string) => {
    try {
      if (user?.profileType === 'Team') {
        await apiService.joinTournament(tournamentId, user.id);
        Alert.alert('Success', 'Successfully joined tournament');
        loadTournaments();
      } else {
        Alert.alert('Error', 'Only teams can join tournaments');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to join tournament');
    }
  };

  const renderSearchBar = () => (
    <View style={styles.searchContainer}>
      <View style={styles.searchInputContainer}>
        <Ionicons name="search" size={20} color={colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search tournaments..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>
    </View>
  );

  const renderFilterButtons = () => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
      {[
        { key: 'all', label: 'All' },
        { key: 'nearby', label: 'Nearby' },
        { key: 'upcoming', label: 'Upcoming' },
        { key: 'ongoing', label: 'Ongoing' },
      ].map((filter) => (
        <TouchableOpacity
          key={filter.key}
          style={[
            styles.filterButton,
            selectedFilter === filter.key && styles.activeFilterButton,
          ]}
          onPress={() => setSelectedFilter(filter.key as any)}
        >
          <Text
            style={[
              styles.filterButtonText,
              selectedFilter === filter.key && styles.activeFilterButtonText,
            ]}
          >
            {filter.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderTournamentCard = (tournament: Tournament) => (
    <TouchableOpacity
      key={tournament.id}
      style={styles.tournamentCard}
      onPress={() => navigation.navigate('TournamentDetails', { tournamentId: tournament.id })}
    >
      <View style={styles.tournamentHeader}>
        <Text style={styles.tournamentName}>{tournament.tournamentName}</Text>
        <View style={[
          styles.statusBadge,
          { backgroundColor: tournament.status === 'ongoing' ? colors.success : colors.warning }
        ]}>
          <Text style={styles.statusText}>{tournament.status.toUpperCase()}</Text>
        </View>
      </View>
      
      <Text style={styles.tournamentDescription}>{tournament.description}</Text>
      
      <View style={styles.tournamentInfo}>
        <View style={styles.infoRow}>
          <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.infoText}>{tournament.location.city}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.infoText}>
            {new Date(tournament.startDate).toLocaleDateString()}
          </Text>
        </View>
        
        <View style={styles.infoRow}>
          <Ionicons name="people-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.infoText}>
            {tournament.currentTeams}/{tournament.maxTeams} teams
          </Text>
        </View>
        
        <View style={styles.infoRow}>
          <Ionicons name="trophy-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.infoText}>{tournament.prize}</Text>
        </View>
      </View>
      
      <View style={styles.tournamentActions}>
        <Text style={styles.entryFee}>Entry: ${tournament.entryFee}</Text>
        {user?.profileType === 'Team' && (
          <TouchableOpacity
            style={styles.joinButton}
            onPress={() => handleJoinTournament(tournament.id)}
          >
            <Text style={styles.joinButtonText}>Join</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderCreateTournamentButton = () => (
    <TouchableOpacity
      style={styles.createButton}
      onPress={() => navigation.navigate('CreateTournament')}
    >
      <Ionicons name="add" size={24} color={colors.surface} />
      <Text style={styles.createButtonText}>Create Tournament</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading tournaments...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderSearchBar()}
      {renderFilterButtons()}
      
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredTournaments.length > 0 ? (
          filteredTournaments.map(renderTournamentCard)
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="trophy-outline" size={64} color={colors.textSecondary} />
            <Text style={styles.emptyStateText}>No tournaments found</Text>
            <Text style={styles.emptyStateSubtext}>
              Try adjusting your search or filters
            </Text>
          </View>
        )}
        
        {user?.profileType === 'Tournament' && renderCreateTournamentButton()}
      </ScrollView>
    </View>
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
  searchContainer: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    padding: spacing.md,
    fontSize: 16,
    color: colors.text,
  },
  filterContainer: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  filterButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginRight: spacing.sm,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  activeFilterButton: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  activeFilterButtonText: {
    color: colors.surface,
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  tournamentCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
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
  tournamentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  tournamentName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.surface,
  },
  tournamentDescription: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  tournamentInfo: {
    marginBottom: spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  infoText: {
    fontSize: 14,
    color: colors.textSecondary,
    marginLeft: spacing.sm,
  },
  tournamentActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  entryFee: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  joinButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  joinButtonText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    padding: spacing.xl,
    marginTop: spacing.xl,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  createButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    margin: spacing.lg,
    borderRadius: borderRadius.md,
  },
  createButtonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: spacing.sm,
  },
});

export default TournamentScreen;
