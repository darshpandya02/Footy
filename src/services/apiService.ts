import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../constants';
import { Player, Team, Tournament, Fixture, Invitation, RegisterData } from '../types';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

// Demo mode: no backend is configured (EXPO_PUBLIC_API_URL unset in a production
// web build). Requests fail fast so screens fall back to their built-in demo data
// instead of calling localhost from the user's browser.
export const DEMO_MODE = !process.env.EXPO_PUBLIC_API_URL && !__DEV__;

const apiFetch = (url: string, init?: RequestInit): Promise<Response> =>
  DEMO_MODE
    ? Promise.reject(new Error('Demo mode: no backend API configured'))
    : fetch(url, init);

const getDemoPlayer = async (): Promise<Player> => {
  const stored = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);
  const user = stored ? JSON.parse(stored) : {};
  return {
    ...user,
    profileType: 'Player',
    position: 'Midfielder',
    height: 178,
    weight: 72,
    isFreeAgent: true,
    stats: {
      totalGoals: 12,
      totalAssists: 9,
      totalMatches: 24,
      totalMinutes: 1980,
      yellowCards: 3,
      redCards: 0,
    },
  } as Player;
};

class ApiService {
  private async getAuthHeaders() {
    const token = await AsyncStorage.getItem(STORAGE_KEYS.USER_TOKEN);
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
  }

  // Authentication
  async login(email: string, password: string) {
    const response = await apiFetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return response.json();
  }

  async register(userData: RegisterData) {
    const response = await apiFetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    return response.json();
  }

  // Player operations
  async getPlayerProfile(playerId: string): Promise<Player> {
    if (DEMO_MODE) return getDemoPlayer();
    const response = await apiFetch(`${API_BASE_URL}/players/${playerId}`, {
      headers: await this.getAuthHeaders(),
    });
    return response.json();
  }

  async updatePlayerProfile(playerId: string, updates: Partial<Player>): Promise<Player> {
    const response = await apiFetch(`${API_BASE_URL}/players/${playerId}`, {
      method: 'PUT',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify(updates),
    });
    return response.json();
  }

  async getPlayerStats(playerId: string) {
    if (DEMO_MODE) return (await getDemoPlayer()).stats;
    const response = await apiFetch(`${API_BASE_URL}/players/${playerId}/stats`, {
      headers: await this.getAuthHeaders(),
    });
    return response.json();
  }

  // Team operations
  async getTeamProfile(teamId: string): Promise<Team> {
    const response = await apiFetch(`${API_BASE_URL}/teams/${teamId}`, {
      headers: await this.getAuthHeaders(),
    });
    return response.json();
  }

  async createTeam(teamData: Partial<Team>): Promise<Team> {
    const response = await apiFetch(`${API_BASE_URL}/teams`, {
      method: 'POST',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify(teamData),
    });
    return response.json();
  }

  async updateTeamProfile(teamId: string, updates: Partial<Team>): Promise<Team> {
    const response = await apiFetch(`${API_BASE_URL}/teams/${teamId}`, {
      method: 'PUT',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify(updates),
    });
    return response.json();
  }

  async getTeamPlayers(teamId: string): Promise<Player[]> {
    const response = await apiFetch(`${API_BASE_URL}/teams/${teamId}/players`, {
      headers: await this.getAuthHeaders(),
    });
    return response.json();
  }

  async invitePlayerToTeam(teamId: string, playerId: string, message?: string): Promise<Invitation> {
    const response = await apiFetch(`${API_BASE_URL}/teams/${teamId}/invite`, {
      method: 'POST',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify({ playerId, message }),
    });
    return response.json();
  }

  // Tournament operations
  async getTournaments(location?: { latitude: number; longitude: number; radius: number }): Promise<Tournament[]> {
    const params = location 
      ? `?lat=${location.latitude}&lng=${location.longitude}&radius=${location.radius}`
      : '';
    
    const response = await apiFetch(`${API_BASE_URL}/tournaments${params}`, {
      headers: await this.getAuthHeaders(),
    });
    return response.json();
  }

  async getTournamentDetails(tournamentId: string): Promise<Tournament> {
    const response = await apiFetch(`${API_BASE_URL}/tournaments/${tournamentId}`, {
      headers: await this.getAuthHeaders(),
    });
    return response.json();
  }

  async createTournament(tournamentData: Partial<Tournament>): Promise<Tournament> {
    const response = await apiFetch(`${API_BASE_URL}/tournaments`, {
      method: 'POST',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify(tournamentData),
    });
    return response.json();
  }

  async joinTournament(tournamentId: string, teamId: string): Promise<Tournament> {
    const response = await apiFetch(`${API_BASE_URL}/tournaments/${tournamentId}/join`, {
      method: 'POST',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify({ teamId }),
    });
    return response.json();
  }

  async inviteTeamToTournament(tournamentId: string, teamId: string, message?: string): Promise<Invitation> {
    const response = await apiFetch(`${API_BASE_URL}/tournaments/${tournamentId}/invite`, {
      method: 'POST',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify({ teamId, message }),
    });
    return response.json();
  }

  // Fixture operations
  async getFixtures(tournamentId?: string, teamId?: string): Promise<Fixture[]> {
    let url = `${API_BASE_URL}/fixtures`;
    const params = [];
    if (tournamentId) params.push(`tournamentId=${tournamentId}`);
    if (teamId) params.push(`teamId=${teamId}`);
    if (params.length > 0) url += `?${params.join('&')}`;

    const response = await apiFetch(url, {
      headers: await this.getAuthHeaders(),
    });
    return response.json();
  }

  async getFixtureDetails(fixtureId: string): Promise<Fixture> {
    const response = await apiFetch(`${API_BASE_URL}/fixtures/${fixtureId}`, {
      headers: await this.getAuthHeaders(),
    });
    return response.json();
  }

  async updateFixtureScore(fixtureId: string, homeScore: number, awayScore: number): Promise<Fixture> {
    const response = await apiFetch(`${API_BASE_URL}/fixtures/${fixtureId}/score`, {
      method: 'PUT',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify({ homeScore, awayScore }),
    });
    return response.json();
  }

  // Invitation operations
  async getInvitations(): Promise<Invitation[]> {
    const response = await apiFetch(`${API_BASE_URL}/invitations`, {
      headers: await this.getAuthHeaders(),
    });
    return response.json();
  }

  async respondToInvitation(invitationId: string, response: 'accepted' | 'declined'): Promise<Invitation> {
    const fetchResponse = await apiFetch(`${API_BASE_URL}/invitations/${invitationId}/respond`, {
      method: 'PUT',
      headers: await this.getAuthHeaders(),
      body: JSON.stringify({ response }),
    });
    return fetchResponse.json();
  }

  // Search operations
  async searchPlayers(query: string): Promise<Player[]> {
    const response = await apiFetch(`${API_BASE_URL}/search/players?q=${encodeURIComponent(query)}`, {
      headers: await this.getAuthHeaders(),
    });
    return response.json();
  }

  async searchTeams(query: string): Promise<Team[]> {
    const response = await apiFetch(`${API_BASE_URL}/search/teams?q=${encodeURIComponent(query)}`, {
      headers: await this.getAuthHeaders(),
    });
    return response.json();
  }

  async searchTournaments(query: string): Promise<Tournament[]> {
    const response = await apiFetch(`${API_BASE_URL}/search/tournaments?q=${encodeURIComponent(query)}`, {
      headers: await this.getAuthHeaders(),
    });
    return response.json();
  }
}

export const apiService = new ApiService();
