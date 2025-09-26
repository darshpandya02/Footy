import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { apiService } from '../../services/apiService';
import { colors, spacing, borderRadius } from '../../constants/theme';
import { Player, Team, Tournament } from '../../types';

interface SearchScreenProps {
  navigation: any;
}

const SearchScreen: React.FC<SearchScreenProps> = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState({
    players: [] as Player[],
    teams: [] as Team[],
    tournaments: [] as Tournament[],
  });
  const [loading, setLoading] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'players' | 'teams' | 'tournaments'>('players');

  useEffect(() => {
    if (searchQuery.length > 2) {
      performSearch();
    } else {
      setSearchResults({ players: [], teams: [], tournaments: [] });
    }
  }, [searchQuery]);

  const performSearch = async () => {
    try {
      setLoading(true);
      const [players, teams, tournaments] = await Promise.all([
        apiService.searchPlayers(searchQuery),
        apiService.searchTeams(searchQuery),
        apiService.searchTournaments(searchQuery),
      ]);
      
      setSearchResults({ players, teams, tournaments });
    } catch (error) {
      console.error('Search error:', error);
      // For demo purposes, use mock data
      setSearchResults(getMockSearchResults());
    } finally {
      setLoading(false);
    }
  };

  const getMockSearchResults = () => ({
    players: [
      {
        id: '1',
        email: 'player1@example.com',
        name: 'John Smith',
        profileType: 'Player' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
        stats: { totalGoals: 15, totalAssists: 8, totalMatches: 20, totalMinutes: 1800, yellowCards: 2, redCards: 0 },
        position: 'Striker' as const,
        height: 180,
        weight: 75,
        isFreeAgent: true,
      },
      {
        id: '2',
        email: 'player2@example.com',
        name: 'Mike Johnson',
        profileType: 'Player' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
        stats: { totalGoals: 5, totalAssists: 12, totalMatches: 18, totalMinutes: 1620, yellowCards: 1, redCards: 0 },
        position: 'Midfielder' as const,
        height: 175,
        weight: 70,
        isFreeAgent: false,
      },
    ],
    teams: [
      {
        id: '1',
        email: 'team1@example.com',
        name: 'Thunder FC',
        profileType: 'Team' as const,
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
    ],
    tournaments: [
      {
        id: '1',
        email: 'tournament1@example.com',
        name: 'Local Championship',
        profileType: 'Tournament' as const,
        createdAt: new Date(),
        updatedAt: new Date(),
        tournamentName: 'Local Championship',
        description: 'A competitive tournament for local teams',
        startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        location: { latitude: 40.7128, longitude: -74.0060, address: '123 Main St', city: 'New York', country: 'USA' },
        maxTeams: 16,
        currentTeams: 8,
        teams: [],
        fixtures: [],
        status: 'upcoming' as const,
        prize: '$1000',
        entryFee: 50,
        rules: ['11v11', '90 minutes', 'No offside'],
        organizerId: 'org1',
        isPublic: true,
      },
    ],
  });

  const renderSearchBar = () => (
    <View style={styles.searchContainer}>
      <View style={styles.searchInputContainer}>
        <Ionicons name="search" size={20} color={colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search players, teams, tournaments..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoFocus
        />
      </View>
    </View>
  );

  const renderTabs = () => (
    <View style={styles.tabsContainer}>
      {[
        { key: 'players', label: 'Players', count: searchResults.players.length },
        { key: 'teams', label: 'Teams', count: searchResults.teams.length },
        { key: 'tournaments', label: 'Tournaments', count: searchResults.tournaments.length },
      ].map((tab) => (
        <TouchableOpacity
          key={tab.key}
          style={[
            styles.tab,
            selectedTab === tab.key && styles.activeTab,
          ]}
          onPress={() => setSelectedTab(tab.key as any)}
        >
          <Text
            style={[
              styles.tabText,
              selectedTab === tab.key && styles.activeTabText,
            ]}
          >
            {tab.label} ({tab.count})
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderPlayerCard = (player: Player) => (
    <TouchableOpacity
      key={player.id}
      style={styles.resultCard}
      onPress={() => navigation.navigate('PlayerProfile', { playerId: player.id })}
    >
      <View style={styles.playerInfo}>
        <View style={styles.playerAvatar}>
          <Ionicons name="person" size={24} color={colors.surface} />
        </View>
        <View style={styles.playerDetails}>
          <Text style={styles.playerName}>{player.name}</Text>
          <Text style={styles.playerPosition}>{player.position}</Text>
          <Text style={styles.playerStatus}>
            {player.isFreeAgent ? 'Free Agent' : 'Team Player'}
          </Text>
        </View>
      </View>
      <View style={styles.playerStats}>
        <Text style={styles.statText}>{player.stats.totalGoals} Goals</Text>
        <Text style={styles.statText}>{player.stats.totalAssists} Assists</Text>
      </View>
    </TouchableOpacity>
  );

  const renderTeamCard = (team: Team) => (
    <TouchableOpacity
      key={team.id}
      style={styles.resultCard}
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
        <Text style={styles.statText}>{team.players.length} Players</Text>
      </View>
    </TouchableOpacity>
  );

  const renderTournamentCard = (tournament: Tournament) => (
    <TouchableOpacity
      key={tournament.id}
      style={styles.resultCard}
      onPress={() => navigation.navigate('TournamentDetails', { tournamentId: tournament.id })}
    >
      <View style={styles.tournamentInfo}>
        <View style={styles.tournamentIcon}>
          <Ionicons name="trophy" size={24} color={colors.surface} />
        </View>
        <View style={styles.tournamentDetails}>
          <Text style={styles.tournamentName}>{tournament.tournamentName}</Text>
          <Text style={styles.tournamentLocation}>{tournament.location.city}</Text>
          <Text style={styles.tournamentDate}>
            {new Date(tournament.startDate).toLocaleDateString()}
          </Text>
        </View>
      </View>
      <View style={styles.tournamentStats}>
        <Text style={styles.statText}>{tournament.currentTeams}/{tournament.maxTeams} Teams</Text>
        <Text style={styles.statText}>${tournament.entryFee} Entry</Text>
      </View>
    </TouchableOpacity>
  );

  const renderResults = () => {
    if (loading) {
      return (
        <View style={styles.loadingContainer}>
          <Text>Searching...</Text>
        </View>
      );
    }

    if (searchQuery.length <= 2) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="search-outline" size={64} color={colors.textSecondary} />
          <Text style={styles.emptyStateText}>Start typing to search</Text>
          <Text style={styles.emptyStateSubtext}>
            Search for players, teams, or tournaments
          </Text>
        </View>
      );
    }

    const results = searchResults[selectedTab];
    
    if (results.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="search-outline" size={64} color={colors.textSecondary} />
          <Text style={styles.emptyStateText}>No results found</Text>
          <Text style={styles.emptyStateSubtext}>
            Try a different search term
          </Text>
        </View>
      );
    }

    return (
      <ScrollView style={styles.resultsContainer}>
        {selectedTab === 'players' && searchResults.players.map(renderPlayerCard)}
        {selectedTab === 'teams' && searchResults.teams.map(renderTeamCard)}
        {selectedTab === 'tournaments' && searchResults.tournaments.map(renderTournamentCard)}
      </ScrollView>
    );
  };

  return (
    <View style={styles.container}>
      {renderSearchBar()}
      {renderTabs()}
      {renderResults()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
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
  resultsContainer: {
    flex: 1,
    padding: spacing.lg,
  },
  resultCard: {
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
  playerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  playerAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  playerDetails: {
    flex: 1,
  },
  playerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  playerPosition: {
    fontSize: 14,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  playerStatus: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
  },
  playerStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  teamInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  teamLogo: {
    width: 50,
    height: 50,
    borderRadius: 25,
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
    fontWeight: 'bold',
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
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  tournamentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  tournamentIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.warning,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  tournamentDetails: {
    flex: 1,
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
  tournamentDate: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  tournamentStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
});

export default SearchScreen;
