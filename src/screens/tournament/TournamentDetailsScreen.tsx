import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { apiService } from '../../services/apiService';
import { colors, spacing, borderRadius } from '../../constants/theme';
import { Tournament, Team, Fixture } from '../../types';

interface TournamentDetailsScreenProps {
  navigation: any;
  route: any;
}

const TournamentDetailsScreen: React.FC<TournamentDetailsScreenProps> = ({ navigation, route }) => {
  const { user } = useAuth();
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'teams' | 'fixtures'>('overview');

  const tournamentId = route.params?.tournamentId;

  useEffect(() => {
    if (tournamentId) {
      loadTournamentData();
    }
  }, [tournamentId]);

  const loadTournamentData = async () => {
    try {
      setLoading(true);
      const tournamentData = await apiService.getTournamentDetails(tournamentId);
      const fixturesData = await apiService.getFixtures(tournamentId);
      setTournament(tournamentData);
      setTeams(tournamentData.teams || []);
      setFixtures(fixturesData);
    } catch (error) {
      console.error('Error loading tournament data:', error);
      // For demo purposes, use mock data
      setTournament(getMockTournament());
      setTeams(getMockTeams());
      setFixtures(getMockFixtures());
    } finally {
      setLoading(false);
    }
  };

  const getMockTournament = (): Tournament => ({
    id: '1',
    email: 'tournament1@example.com',
    name: 'Local Championship',
    profileType: 'Tournament',
    createdAt: new Date(),
    updatedAt: new Date(),
    tournamentName: 'Local Championship',
    description: 'A competitive tournament for local teams featuring the best football talent in the area. Join us for exciting matches and great prizes!',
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
    rules: ['11v11', '90 minutes', 'No offside', 'Substitutions allowed'],
    organizerId: 'org1',
    isPublic: true,
  });

  const getMockTeams = (): Team[] => [
    {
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
    {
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
  ];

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
      scheduledDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      venue: 'Central Park Field 1',
      status: 'scheduled',
      matchEvents: [],
    },
  ];

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTournamentData();
    setRefreshing(false);
  };

  const handleJoinTournament = async () => {
    try {
      if (user?.profileType === 'Team') {
        await apiService.joinTournament(tournamentId, user.id);
        Alert.alert('Success', 'Successfully joined tournament!');
        loadTournamentData();
      } else {
        Alert.alert('Error', 'Only teams can join tournaments');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to join tournament');
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.tournamentInfo}>
        <Text style={styles.tournamentName}>{tournament?.tournamentName}</Text>
        <View style={styles.statusContainer}>
          <View style={[
            styles.statusBadge,
            { backgroundColor: tournament?.status === 'ongoing' ? colors.success : colors.warning }
          ]}>
            <Text style={styles.statusText}>{tournament?.status?.toUpperCase()}</Text>
          </View>
        </View>
      </View>
      
      <Text style={styles.tournamentDescription}>{tournament?.description}</Text>
      
      <View style={styles.tournamentDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.detailText}>
            {new Date(tournament?.startDate || '').toLocaleDateString()} - {new Date(tournament?.endDate || '').toLocaleDateString()}
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Ionicons name="location-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.detailText}>{tournament?.location.city}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Ionicons name="people-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.detailText}>
            {tournament?.currentTeams}/{tournament?.maxTeams} teams
          </Text>
        </View>
        
        <View style={styles.detailRow}>
          <Ionicons name="trophy-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.detailText}>{tournament?.prize}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Ionicons name="card-outline" size={16} color={colors.textSecondary} />
          <Text style={styles.detailText}>Entry: ${tournament?.entryFee}</Text>
        </View>
      </View>
    </View>
  );

  const renderTabs = () => (
    <View style={styles.tabsContainer}>
      {[
        { key: 'overview', label: 'Overview' },
        { key: 'teams', label: `Teams (${teams.length})` },
        { key: 'fixtures', label: `Fixtures (${fixtures.length})` },
      ].map((tab) => (
        <TouchableOpacity
          key={tab.key}
          style={[
            styles.tab,
            activeTab === tab.key && styles.activeTab,
          ]}
          onPress={() => setActiveTab(tab.key as any)}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === tab.key && styles.activeTabText,
            ]}
          >
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderOverview = () => (
    <View style={styles.tabContent}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Rules</Text>
        {tournament?.rules?.map((rule, index) => (
          <Text key={index} style={styles.ruleText}>• {rule}</Text>
        ))}
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tournament Progress</Text>
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${(tournament?.currentTeams || 0) / (tournament?.maxTeams || 1) * 100}%` }
              ]} 
            />
          </View>
          <Text style={styles.progressText}>
            {tournament?.currentTeams} of {tournament?.maxTeams} teams registered
          </Text>
        </View>
      </View>
    </View>
  );

  const renderTeams = () => (
    <View style={styles.tabContent}>
      {teams.map((team) => (
        <TouchableOpacity
          key={team.id}
          style={styles.teamCard}
          onPress={() => navigation.navigate('TeamProfile', { teamId: team.id })}
        >
          <View style={styles.teamInfo}>
            <View style={styles.teamLogo}>
              <Ionicons name="people" size={24} color={colors.surface} />
            </View>
            <View style={styles.teamDetails}>
              <Text style={styles.teamName}>{team.teamName}</Text>
              <Text style={styles.teamLocation}>{team.location.city}</Text>
              <Text style={styles.teamFounded}>Founded {team.foundedYear}</Text>
            </View>
          </View>
          <View style={styles.teamStats}>
            <Text style={styles.statText}>{team.teamStats.wins}W-{team.teamStats.draws}D-{team.teamStats.losses}L</Text>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderFixtures = () => (
    <View style={styles.tabContent}>
      {fixtures.map((fixture) => (
        <TouchableOpacity
          key={fixture.id}
          style={styles.fixtureCard}
          onPress={() => navigation.navigate('FixtureDetails', { fixtureId: fixture.id })}
        >
          <View style={styles.fixtureHeader}>
            <Text style={styles.fixtureDate}>
              {new Date(fixture.scheduledDate).toLocaleDateString()}
            </Text>
            <View style={[
              styles.statusBadge,
              { backgroundColor: fixture.status === 'completed' ? colors.success : colors.warning }
            ]}>
              <Text style={styles.statusText}>{fixture.status.toUpperCase()}</Text>
            </View>
          </View>
          
          <View style={styles.fixtureTeams}>
            <Text style={styles.teamName}>{fixture.homeTeam?.name || 'TBD'}</Text>
            <Text style={styles.vsText}>VS</Text>
            <Text style={styles.teamName}>{fixture.awayTeam?.name || 'TBD'}</Text>
          </View>
          
          <Text style={styles.fixtureVenue}>{fixture.venue}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderActionButton = () => {
    if (user?.profileType === 'Team' && tournament?.status === 'upcoming') {
      return (
        <TouchableOpacity style={styles.joinButton} onPress={handleJoinTournament}>
          <Text style={styles.joinButtonText}>Join Tournament</Text>
        </TouchableOpacity>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading tournament details...</Text>
      </View>
    );
  }

  if (!tournament) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Tournament not found</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadTournamentData}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {renderHeader()}
        {renderTabs()}
        
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'teams' && renderTeams()}
        {activeTab === 'fixtures' && renderFixtures()}
      </ScrollView>
      
      {renderActionButton()}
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
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: spacing.lg,
  },
  errorText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.md,
  },
  retryButtonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: colors.primary,
    padding: spacing.lg,
  },
  tournamentInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  tournamentName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.surface,
    flex: 1,
  },
  statusContainer: {
    marginLeft: spacing.md,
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
    fontSize: 16,
    color: colors.surface,
    opacity: 0.9,
    marginBottom: spacing.md,
    lineHeight: 22,
  },
  tournamentDetails: {
    gap: spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 14,
    color: colors.surface,
    opacity: 0.9,
    marginLeft: spacing.sm,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: colors.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  activeTabText: {
    color: colors.primary,
  },
  tabContent: {
    padding: spacing.lg,
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.md,
  },
  ruleText: {
    fontSize: 14,
    color: colors.text,
    marginBottom: spacing.xs,
    lineHeight: 20,
  },
  progressContainer: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  progressBar: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: 4,
    marginBottom: spacing.sm,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  teamCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.md,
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
  teamInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  teamLogo: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  teamDetails: {
    flex: 1,
  },
  teamName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  teamLocation: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  teamFounded: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  teamStats: {
    marginLeft: spacing.sm,
  },
  statText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  fixtureCard: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.md,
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
  fixtureHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  fixtureDate: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  fixtureTeams: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  vsText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.textSecondary,
  },
  fixtureVenue: {
    fontSize: 12,
    color: colors.primary,
  },
  joinButton: {
    backgroundColor: colors.primary,
    margin: spacing.lg,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  joinButtonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default TournamentDetailsScreen;
