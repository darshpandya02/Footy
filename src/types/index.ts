export interface User {
  id: string;
  email: string;
  name: string;
  profileType: 'Player' | 'Team' | 'Tournament';
  createdAt: Date;
  updatedAt: Date;
}

export interface Player extends User {
  profileType: 'Player';
  stats: PlayerStats;
  teamId?: string;
  position: PlayerPosition;
  height: number; // in cm
  weight: number; // in kg
  profileImage?: string;
  isFreeAgent: boolean;
  joinDate?: Date;
}

export interface PlayerStats {
  totalGoals: number;
  totalAssists: number;
  totalMatches: number;
  totalMinutes: number;
  yellowCards: number;
  redCards: number;
  cleanSheets?: number; // for goalkeepers
  goalsConceded?: number; // for goalkeepers
}

export type PlayerPosition = 
  | 'Goalkeeper' 
  | 'Defender' 
  | 'Midfielder' 
  | 'Forward' 
  | 'Left Back' 
  | 'Right Back' 
  | 'Center Back' 
  | 'Defensive Midfielder' 
  | 'Attacking Midfielder' 
  | 'Left Winger' 
  | 'Right Winger' 
  | 'Striker';

export interface Team extends User {
  profileType: 'Team';
  teamName: string;
  logo?: string;
  foundedYear: number;
  location: Location;
  players: Player[];
  captainId: string;
  managerId: string;
  teamStats: TeamStats;
  isActive: boolean;
}

export interface TeamStats {
  totalMatches: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  currentStreak: 'win' | 'draw' | 'loss';
  streakCount: number;
}

export interface Tournament extends User {
  profileType: 'Tournament';
  tournamentName: string;
  description: string;
  startDate: Date;
  endDate: Date;
  location: Location;
  maxTeams: number;
  currentTeams: number;
  teams: Team[];
  fixtures: Fixture[];
  status: TournamentStatus;
  prize: string;
  entryFee: number;
  rules: string[];
  organizerId: string;
  isPublic: boolean;
}

export type TournamentStatus = 'upcoming' | 'ongoing' | 'completed' | 'cancelled';

export interface Fixture {
  id: string;
  tournamentId: string;
  homeTeamId: string;
  awayTeamId: string;
  homeTeam: Team;
  awayTeam: Team;
  scheduledDate: Date;
  venue: string;
  status: FixtureStatus;
  homeScore?: number;
  awayScore?: number;
  referee?: string;
  weather?: string;
  attendance?: number;
  matchEvents: MatchEvent[];
}

export type FixtureStatus = 'scheduled' | 'live' | 'completed' | 'postponed' | 'cancelled';

export interface MatchEvent {
  id: string;
  type: 'goal' | 'assist' | 'yellow_card' | 'red_card' | 'substitution' | 'penalty';
  playerId: string;
  teamId: string;
  minute: number;
  description: string;
  timestamp: Date;
}

export interface Location {
  latitude: number;
  longitude: number;
  address: string;
  city: string;
  country: string;
}

export interface Invitation {
  id: string;
  fromUserId: string;
  toUserId: string;
  type: 'team_invite' | 'tournament_invite';
  status: 'pending' | 'accepted' | 'declined';
  message?: string;
  createdAt: Date;
  expiresAt: Date;
  teamId?: string;
  tournamentId?: string;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  profileType: 'Player' | 'Team' | 'Tournament';
  additionalData?: Partial<Player> | Partial<Team> | Partial<Tournament>;
}

export interface NavigationProps {
  navigation: any;
  route: any;
}

export interface Theme {
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    error: string;
    success: string;
    warning: string;
    border: string;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  borderRadius: {
    sm: number;
    md: number;
    lg: number;
  };
}
