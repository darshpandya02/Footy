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
import { apiService } from '../../services/apiService';
import { colors, spacing, borderRadius } from '../../constants/theme';
import { Invitation } from '../../types';

interface NotificationsScreenProps {
  navigation: any;
}

const NotificationsScreen: React.FC<NotificationsScreenProps> = ({ navigation }) => {
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInvitations();
  }, []);

  const loadInvitations = async () => {
    try {
      setLoading(true);
      const invitationsData = await apiService.getInvitations();
      setInvitations(invitationsData);
    } catch (error) {
      console.error('Error loading invitations:', error);
      // For demo purposes, use mock data
      setInvitations(getMockInvitations());
    } finally {
      setLoading(false);
    }
  };

  const getMockInvitations = (): Invitation[] => [
    {
      id: '1',
      fromUserId: 'team1',
      toUserId: 'player1',
      type: 'team_invite',
      status: 'pending',
      message: 'Thunder FC would like to invite you to join their team!',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      expiresAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      teamId: 'team1',
    },
    {
      id: '2',
      fromUserId: 'tournament1',
      toUserId: 'team1',
      type: 'tournament_invite',
      status: 'pending',
      message: 'Local Championship is inviting your team to participate!',
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      expiresAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      tournamentId: 'tournament1',
    },
    {
      id: '3',
      fromUserId: 'team2',
      toUserId: 'player1',
      type: 'team_invite',
      status: 'accepted',
      message: 'Lightning FC invited you to join their team',
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      expiresAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      teamId: 'team2',
    },
  ];

  const onRefresh = async () => {
    setRefreshing(true);
    await loadInvitations();
    setRefreshing(false);
  };

  const handleRespondToInvitation = async (invitationId: string, response: 'accepted' | 'declined') => {
    try {
      await apiService.respondToInvitation(invitationId, response);
      Alert.alert(
        'Success',
        `Invitation ${response === 'accepted' ? 'accepted' : 'declined'} successfully`
      );
      loadInvitations();
    } catch (error) {
      Alert.alert('Error', 'Failed to respond to invitation');
    }
  };

  const getInvitationIcon = (type: string) => {
    switch (type) {
      case 'team_invite':
        return 'people';
      case 'tournament_invite':
        return 'trophy';
      default:
        return 'notifications';
    }
  };

  const getInvitationColor = (type: string) => {
    switch (type) {
      case 'team_invite':
        return colors.primary;
      case 'tournament_invite':
        return colors.warning;
      default:
        return colors.textSecondary;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return colors.warning;
      case 'accepted':
        return colors.success;
      case 'declined':
        return colors.error;
      default:
        return colors.textSecondary;
    }
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d ago`;
    }
  };

  const renderInvitationCard = (invitation: Invitation) => (
    <View key={invitation.id} style={styles.invitationCard}>
      <View style={styles.invitationHeader}>
        <View style={styles.invitationIconContainer}>
          <Ionicons
            name={getInvitationIcon(invitation.type) as any}
            size={24}
            color={getInvitationColor(invitation.type)}
          />
        </View>
        <View style={styles.invitationInfo}>
          <Text style={styles.invitationType}>
            {invitation.type === 'team_invite' ? 'Team Invitation' : 'Tournament Invitation'}
          </Text>
          <Text style={styles.invitationDate}>{formatDate(invitation.createdAt)}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(invitation.status) }]}>
          <Text style={styles.statusText}>{invitation.status.toUpperCase()}</Text>
        </View>
      </View>

      <Text style={styles.invitationMessage}>{invitation.message}</Text>

      {invitation.status === 'pending' && (
        <View style={styles.invitationActions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.declineButton]}
            onPress={() => handleRespondToInvitation(invitation.id, 'declined')}
          >
            <Text style={styles.declineButtonText}>Decline</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.acceptButton]}
            onPress={() => handleRespondToInvitation(invitation.id, 'accepted')}
          >
            <Text style={styles.acceptButtonText}>Accept</Text>
          </TouchableOpacity>
        </View>
      )}

      {invitation.expiresAt && invitation.status === 'pending' && (
        <Text style={styles.expiryText}>
          Expires {new Date(invitation.expiresAt).toLocaleDateString()}
        </Text>
      )}
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="notifications-outline" size={64} color={colors.textSecondary} />
      <Text style={styles.emptyStateText}>No notifications</Text>
      <Text style={styles.emptyStateSubtext}>
        You'll see invitations and updates here
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading notifications...</Text>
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
        {invitations.length > 0 ? (
          invitations.map(renderInvitationCard)
        ) : (
          renderEmptyState()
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
  scrollView: {
    flex: 1,
    padding: spacing.lg,
  },
  invitationCard: {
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
  invitationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  invitationIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  invitationInfo: {
    flex: 1,
  },
  invitationType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  invitationDate: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  statusText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: colors.surface,
  },
  invitationMessage: {
    fontSize: 14,
    color: colors.text,
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  invitationActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  actionButton: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginHorizontal: spacing.xs,
  },
  acceptButton: {
    backgroundColor: colors.success,
  },
  declineButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.error,
  },
  acceptButtonText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: '600',
  },
  declineButtonText: {
    color: colors.error,
    fontSize: 14,
    fontWeight: '600',
  },
  expiryText: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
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

export default NotificationsScreen;
