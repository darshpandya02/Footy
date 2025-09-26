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
import { apiService } from '../../services/apiService';
import { colors, spacing, borderRadius } from '../../constants/theme';
import { Fixture, FIXTURE_STATUS } from '../../types';

interface FixtureScreenProps {
  navigation: any;
}

const FixtureScreen: React.FC<FixtureScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [filteredFixtures, setFilteredFixtures] = useState<Fixture[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'scheduled' | 'live' | 'completed'>('all');

  useEffect(() => {
    loadFixtures();
  }, []);

  useEffect(() => {
    filterFixtures();
  }, [fixtures, searchQuery, selectedFilter]);

  const loadFixtures = async () => {
    try {
      setLoading(true);
      const fixturesData = await apiService.getFixtures();
      setFixtures(fixturesData);
    } catch (error) {
      console.error('Error loading fixtures:', error);
      // For demo purposes, use mock data
      setFixtures(getMockFixtures());
    } finally {
      setLoading(false);
    }
  };

  const getMockFixtures = (): Fixture[] => [
    {
      id: '1',
      tournamentId: '1',
      homeTeamId: 'team1',
      awayTeamId: 'team2',
      homeTeam: {
        id: 'team1',
        email: 'team1@example.com',
        name: 'Thunder FC',
        profileType: 'Team',
        createdAt: new Date(),
        updatedAt: new Date(),
        teamName: 'Thunder FC',
        foundedYear: 2020,
        location: { latitude: 40.7128, longitude: -74.0060, address: '123 Main St', city: 'New York', country: 'USA' },
        players: [],
        captainId: 'player1',
        managerId: 'manager1',
        teamStats: { totalMatches: 10, wins: 7, draws: 2, losses: 1, goalsFor: 25, goalsAgainst: 8, currentStreak: 'win', streakCount: 3 },
        isActive: true,
      },
      awayTeam: {
        id: 'team2',
        email: 'team2@example.com',
        name: 'Lightning FC',
        profileType: 'Team',
        createdAt: new Date(),
        updatedAt: new Date(),
        teamName: 'Lightning FC',
        foundedYear: 2019,
        location: { latitude: 40.7589, longitude: -73.9851, address: '456 Oak Ave', city: 'New York', country: 'USA' },
        players: [],
        captainId: 'player2',
        managerId: 'manager2',
        teamStats: { totalMatches: 10, wins: 5, draws: 3, losses: 2, goalsFor: 18, goalsAgainst: 12, currentStreak: 'draw', streakCount: 1 },
        isActive: true,
      },
      scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days from now
      venue: 'Central Park Field 1',
      status: 'scheduled',
      matchEvents: [],
    },
    {
      id: '2',
      tournamentId: '1',
      homeTeamId: 'team3',
      awayTeamId: 'team4',
      homeTeam: {
        id: 'team3',
        email: 'team3@example.com',
        name: 'Eagles FC',
        profileType: 'Team',
        createdAt: new Date(),
        updatedAt: new Date(),
        teamName: 'Eagles FC',
        foundedYear: 2021,
        location: { latitude: 40.7831, longitude: -73.9712, address: '789 Pine St', city: 'New York', country: 'USA' },
        players: [],
        captainId: 'player3',
        managerId: 'manager3',
        teamStats: { totalMatches: 8, wins: 4, draws: 2, losses: 2, goalsFor: 15, goalsAgainst: 10, currentStreak: 'win', streakCount: 2 },
        isActive: true,
      },
      awayTeam: {
        id: 'team4',
        email: 'team4@example.com',
        name: 'Lions FC',
        profileType: 'Team',
        createdAt: new Date(),
        updatedAt: new Date(),
        teamName: 'Lions FC',
        foundedYear: 2018,
        location: { latitude: 40.7505, longitude: -73.9934, address: '321 Elm St', city: 'New York', country: 'USA' },
        players: [],
        captainId: 'player4',
        managerId: 'manager4',
        teamStats: { totalMatches: 8, wins: 3, draws: 1, losses: 4, goalsFor: 12, goalsAgainst: 16, currentStreak: 'loss', streakCount: 1 },
        isActive: true,
      },
      scheduledDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
      venue: 'Riverside Stadium',
      status: 'completed',
      homeScore: 2,
      awayScore: 1,
      matchEvents: [],
    },
  ];

  const filterFixtures = () => {
    let filtered = [...fixtures];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(fixture =>
        fixture.homeTeam?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        fixture.awayTeam?.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        fixture.venue.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    switch (selectedFilter) {
      case 'scheduled':
        filtered = filtered.filter(f => f.status === 'scheduled');
        break;
      case 'live':
        filtered = filtered.filter(f => f.status === 'live');
        break;
      case 'completed':
        filtered = filtered.filter(f => f.status === 'completed');
        break;
    }

    // Sort by date
    filtered.sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime());

    setFilteredFixtures(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadFixtures();
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return colors.warning;
      case 'live':
        return colors.success;
      case 'completed':
        return colors.textSecondary;
      case 'postponed':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderSearchBar = () => (
    <View style={styles.searchContainer}>
      <View style={styles.searchInputContainer}>
        <Ionicons name="search" size={20} color={colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search fixtures..."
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
        { key: 'scheduled', label: 'Scheduled' },
        { key: 'live', label: 'Live' },
        { key: 'completed', label: 'Completed' },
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

  const renderFixtureCard = (fixture: Fixture) => (
    <TouchableOpacity
      key={fixture.id}
      style={styles.fixtureCard}
      onPress={() => navigation.navigate('FixtureDetails', { fixtureId: fixture.id })}
    >
      <View style={styles.fixtureHeader}>
        <View style={styles.statusContainer}>
          <View style={[styles.statusDot, { backgroundColor: getStatusColor(fixture.status) }]} />
          <Text style={[styles.statusText, { color: getStatusColor(fixture.status) }]}>
            {fixture.status.toUpperCase()}
          </Text>
        </View>
        <Text style={styles.fixtureDate}>{formatDate(fixture.scheduledDate)}</Text>
      </View>

      <View style={styles.teamsContainer}>
        <View style={styles.teamContainer}>
          <Text style={styles.teamName}>{fixture.homeTeam?.name || 'TBD'}</Text>
          {fixture.homeScore !== undefined && (
            <Text style={styles.score}>{fixture.homeScore}</Text>
          )}
        </View>
        
        <View style={styles.vsContainer}>
          <Text style={styles.vsText}>VS</Text>
        </View>
        
        <View style={styles.teamContainer}>
          <Text style={styles.teamName}>{fixture.awayTeam?.name || 'TBD'}</Text>
          {fixture.awayScore !== undefined && (
            <Text style={styles.score}>{fixture.awayScore}</Text>
          )}
        </View>
      </View>

      <View style={styles.fixtureInfo}>
        <View style={styles.infoRow}>
          <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.infoText}>{fixture.venue}</Text>
        </View>
        
        {fixture.referee && (
          <View style={styles.infoRow}>
            <Ionicons name="person-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.infoText}>Ref: {fixture.referee}</Text>
          </View>
        )}
        
        {fixture.weather && (
          <View style={styles.infoRow}>
            <Ionicons name="partly-sunny-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.infoText}>{fixture.weather}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading fixtures...</Text>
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
        {filteredFixtures.length > 0 ? (
          filteredFixtures.map(renderFixtureCard)
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={64} color={colors.textSecondary} />
            <Text style={styles.emptyStateText}>No fixtures found</Text>
            <Text style={styles.emptyStateSubtext}>
              Try adjusting your search or filters
            </Text>
          </View>
        )}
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
  fixtureCard: {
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
  fixtureHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: spacing.xs,
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  fixtureDate: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  teamsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  teamContainer: {
    flex: 1,
    alignItems: 'center',
  },
  teamName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  score: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
  },
  vsContainer: {
    paddingHorizontal: spacing.md,
  },
  vsText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.textSecondary,
  },
  fixtureInfo: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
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
});

export default FixtureScreen;
