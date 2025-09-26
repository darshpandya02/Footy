import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { apiService } from '../../services/apiService';
import { colors, spacing, borderRadius } from '../../constants/theme';
import { Team, Player } from '../../types';

interface TeamProfileScreenProps {
  navigation: any;
  route: any;
}

const TeamProfileScreen: React.FC<TeamProfileScreenProps> = ({ navigation, route }) => {
  const { user } = useAuth();
  const [team, setTeam] = useState<Team | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showAllPlayers, setShowAllPlayers] = useState(false);

  const teamId = route.params?.teamId || user?.id;

  useEffect(() => {
    if (teamId) {
      loadTeamData();
    }
  }, [teamId]);

  const loadTeamData = async () => {
    try {
      setLoading(true);
      const teamData = await apiService.getTeamProfile(teamId);
      const teamPlayers = await apiService.getTeamPlayers(teamId);
      setTeam(teamData);
      setPlayers(teamPlayers);
    } catch (error) {
      console.error('Error loading team data:', error);
      // For demo purposes, use mock data
      setTeam(getMockTeam());
      setPlayers(getMockPlayers());
    } finally {
      setLoading(false);
    }
  };

  const getMockTeam = (): Team => ({
    id: 'team1',
    email: 'team1@example.com',
    name: 'Thunder FC',
    profileType: 'Team',
    createdAt: new Date(),
    updatedAt: new Date(),
    teamName: 'Thunder FC',
    foundedYear: 2020,
    location: {
      latitude: 40.7128,
      longitude: -74.0060,
      address: '123 Main St',
      city: 'New York',
      country: 'USA',
    },
    players: [],
    captainId: 'player1',
    managerId: 'manager1',
    teamStats: {
      totalMatches: 10,
      wins: 7,
      draws: 2,
      losses: 1,
      goalsFor: 25,
      goalsAgainst: 8,
      currentStreak: 'win',
      streakCount: 3,
    },
    isActive: true,
  });

  const getMockPlayers = (): Player[] => [
    {
      id: 'player1',
      email: 'player1@example.com',
      name: 'John Smith',
      profileType: 'Player',
      createdAt: new Date(),
      updatedAt: new Date(),
      stats: { totalGoals: 15, totalAssists: 8, totalMatches: 20, totalMinutes: 1800, yellowCards: 2, redCards: 0 },
      position: 'Striker',
      height: 180,
      weight: 75,
      isFreeAgent: false,
    },
    {
      id: 'player2',
      email: 'player2@example.com',
      name: 'Mike Johnson',
      profileType: 'Player',
      createdAt: new Date(),
      updatedAt: new Date(),
      stats: { totalGoals: 5, totalAssists: 12, totalMatches: 18, totalMinutes: 1620, yellowCards: 1, redCards: 0 },
      position: 'Midfielder',
      height: 175,
      weight: 70,
      isFreeAgent: false,
    },
    {
      id: 'player3',
      email: 'player3@example.com',
      name: 'David Wilson',
      profileType: 'Player',
      createdAt: new Date(),
      updatedAt: new Date(),
      stats: { totalGoals: 3, totalAssists: 5, totalMatches: 15, totalMinutes: 1350, yellowCards: 0, redCards: 0 },
      position: 'Defender',
      height: 185,
      weight: 80,
      isFreeAgent: false,
    },
  ];

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTeamData();
    setRefreshing(false);
  };

  const handleInvitePlayer = () => {
    navigation.navigate('Search', { filter: 'players' });
  };

  const handleEditTeam = () => {
    navigation.navigate('EditTeamProfile', { team });
  };

  const renderTeamHeader = () => (
    <View style={styles.teamHeader}>
      <View style={styles.logoContainer}>
        {team?.logo ? (
          <Image source={{ uri: team.logo }} style={styles.teamLogo} />
        ) : (
          <View style={styles.defaultLogo}>
            <Ionicons name="people" size={40} color={colors.surface} />
          </View>
        )}
      </View>
      <Text style={styles.teamName}>{team?.teamName}</Text>
      <Text style={styles.teamFounded}>Founded {team?.foundedYear}</Text>
      <Text style={styles.teamLocation}>{team?.location.city}, {team?.location.country}</Text>
    </View>
  );

  const renderTeamStats = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Team Statistics</Text>
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{team?.teamStats.totalMatches || 0}</Text>
          <Text style={styles.statLabel}>Matches</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{team?.teamStats.wins || 0}</Text>
          <Text style={styles.statLabel}>Wins</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{team?.teamStats.draws || 0}</Text>
          <Text style={styles.statLabel}>Draws</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{team?.teamStats.losses || 0}</Text>
          <Text style={styles.statLabel}>Losses</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{team?.teamStats.goalsFor || 0}</Text>
          <Text style={styles.statLabel}>Goals For</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{team?.teamStats.goalsAgainst || 0}</Text>
          <Text style={styles.statLabel}>Goals Against</Text>
        </View>
      </View>
      
      <View style={styles.streakContainer}>
        <Text style={styles.streakText}>
          Current Streak: {team?.teamStats.currentStreak} ({team?.teamStats.streakCount} games)
        </Text>
      </View>
    </View>
  );

  const renderPlayers = () => {
    const playersToShow = showAllPlayers ? players : players.slice(0, 6);
    
    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Players ({players.length})</Text>
          {user?.id === teamId && (
            <TouchableOpacity style={styles.inviteButton} onPress={handleInvitePlayer}>
              <Ionicons name="person-add" size={16} color={colors.primary} />
              <Text style={styles.inviteButtonText}>Invite</Text>
            </TouchableOpacity>
          )}
        </View>
        
        {playersToShow.map((player) => (
          <TouchableOpacity
            key={player.id}
            style={styles.playerCard}
            onPress={() => navigation.navigate('PlayerProfile', { playerId: player.id })}
          >
            <View style={styles.playerAvatar}>
              <Ionicons name="person" size={20} color={colors.surface} />
            </View>
            <View style={styles.playerInfo}>
              <Text style={styles.playerName}>{player.name}</Text>
              <Text style={styles.playerPosition}>{player.position}</Text>
            </View>
            <View style={styles.playerStats}>
              <Text style={styles.playerStatText}>{player.stats.totalGoals}G</Text>
              <Text style={styles.playerStatText}>{player.stats.totalAssists}A</Text>
            </View>
            {player.id === team?.captainId && (
              <View style={styles.captainBadge}>
                <Text style={styles.captainText}>C</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
        
        {players.length > 6 && (
          <TouchableOpacity
            style={styles.showMoreButton}
            onPress={() => setShowAllPlayers(!showAllPlayers)}
          >
            <Text style={styles.showMoreText}>
              {showAllPlayers ? 'Show Less' : `Show All ${players.length} Players`}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderActionButtons = () => {
    if (user?.id !== teamId) return null;
    
    return (
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.editButton} onPress={handleEditTeam}>
          <Ionicons name="create-outline" size={20} color={colors.surface} />
          <Text style={styles.editButtonText}>Edit Team</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading team profile...</Text>
      </View>
    );
  }

  if (!team) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Unable to load team profile</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadTeamData}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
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
      {renderTeamHeader()}
      {renderTeamStats()}
      {renderPlayers()}
      {renderActionButtons()}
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
  teamHeader: {
    backgroundColor: colors.primary,
    padding: spacing.xl,
    alignItems: 'center',
  },
  logoContainer: {
    marginBottom: spacing.md,
  },
  teamLogo: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  defaultLogo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  teamName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.surface,
    marginBottom: spacing.xs,
  },
  teamFounded: {
    fontSize: 16,
    color: colors.surface,
    opacity: 0.9,
    marginBottom: spacing.xs,
  },
  teamLocation: {
    fontSize: 14,
    color: colors.surface,
    opacity: 0.8,
  },
  section: {
    padding: spacing.lg,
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
  inviteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  inviteButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: spacing.xs,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  statCard: {
    width: '30%',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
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
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  streakContainer: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  streakText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  playerCard: {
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
  playerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  playerInfo: {
    flex: 1,
  },
  playerName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  playerPosition: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  playerStats: {
    flexDirection: 'row',
    marginRight: spacing.sm,
  },
  playerStatText: {
    fontSize: 12,
    color: colors.textSecondary,
    marginLeft: spacing.sm,
  },
  captainBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.warning,
    justifyContent: 'center',
    alignItems: 'center',
  },
  captainText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: colors.surface,
  },
  showMoreButton: {
    alignItems: 'center',
    padding: spacing.md,
  },
  showMoreText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  actionButtons: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  editButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    borderRadius: borderRadius.md,
  },
  editButtonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: '600',
    marginLeft: spacing.sm,
  },
});

export default TeamProfileScreen;
