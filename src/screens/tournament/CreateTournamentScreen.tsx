import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { LocationService } from '../../services/locationService';
import { apiService } from '../../services/apiService';
import { colors, spacing, borderRadius } from '../../constants/theme';
import { Tournament, Location as LocationType } from '../../types';

interface CreateTournamentScreenProps {
  navigation: any;
}

const CreateTournamentScreen: React.FC<CreateTournamentScreenProps> = ({ navigation }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState<LocationType | null>(null);
  const [formData, setFormData] = useState({
    tournamentName: '',
    description: '',
    startDate: '',
    endDate: '',
    maxTeams: '16',
    entryFee: '',
    prize: '',
    rules: '',
    isPublic: true,
  });

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    try {
      const currentLocation = await LocationService.getCurrentLocation();
      setLocation(currentLocation);
    } catch (error) {
      Alert.alert('Location Error', 'Unable to get your location. Please enter it manually.');
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCreateTournament = async () => {
    if (!formData.tournamentName || !formData.description || !formData.startDate || !formData.endDate) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (!location) {
      Alert.alert('Error', 'Location is required to create a tournament');
      return;
    }

    try {
      setLoading(true);
      
      const tournamentData: Partial<Tournament> = {
        tournamentName: formData.tournamentName,
        description: formData.description,
        startDate: new Date(formData.startDate),
        endDate: new Date(formData.endDate),
        location: location,
        maxTeams: parseInt(formData.maxTeams),
        currentTeams: 0,
        teams: [],
        fixtures: [],
        status: 'upcoming',
        prize: formData.prize,
        entryFee: parseFloat(formData.entryFee) || 0,
        rules: formData.rules ? formData.rules.split(',').map(rule => rule.trim()) : [],
        organizerId: user?.id || '',
        isPublic: formData.isPublic,
      };

      await apiService.createTournament(tournamentData);
      Alert.alert('Success', 'Tournament created successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.error('Error creating tournament:', error);
      Alert.alert('Error', 'Failed to create tournament. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderFormField = (
    label: string,
    field: string,
    value: string,
    placeholder: string,
    required: boolean = false,
    multiline: boolean = false,
    keyboardType: any = 'default'
  ) => (
    <View style={styles.inputContainer}>
      <Text style={styles.label}>
        {label} {required && <Text style={styles.required}>*</Text>}
      </Text>
      <TextInput
        style={[styles.input, multiline && styles.textArea]}
        value={value}
        onChangeText={(text) => handleInputChange(field, text)}
        placeholder={placeholder}
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
        keyboardType={keyboardType}
      />
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={colors.surface} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Create Tournament</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.formContainer}>
          {renderFormField(
            'Tournament Name',
            'tournamentName',
            formData.tournamentName,
            'Enter tournament name',
            true
          )}

          {renderFormField(
            'Description',
            'description',
            formData.description,
            'Describe your tournament',
            true,
            true
          )}

          <View style={styles.row}>
            <View style={[styles.inputContainer, { flex: 1, marginRight: spacing.sm }]}>
              <Text style={styles.label}>
                Start Date <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={styles.input}
                value={formData.startDate}
                onChangeText={(text) => handleInputChange('startDate', text)}
                placeholder="YYYY-MM-DD"
              />
            </View>
            <View style={[styles.inputContainer, { flex: 1, marginLeft: spacing.sm }]}>
              <Text style={styles.label}>
                End Date <Text style={styles.required}>*</Text>
              </Text>
              <TextInput
                style={styles.input}
                value={formData.endDate}
                onChangeText={(text) => handleInputChange('endDate', text)}
                placeholder="YYYY-MM-DD"
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.inputContainer, { flex: 1, marginRight: spacing.sm }]}>
              <Text style={styles.label}>Max Teams</Text>
              <TextInput
                style={styles.input}
                value={formData.maxTeams}
                onChangeText={(text) => handleInputChange('maxTeams', text)}
                placeholder="16"
                keyboardType="numeric"
              />
            </View>
            <View style={[styles.inputContainer, { flex: 1, marginLeft: spacing.sm }]}>
              <Text style={styles.label}>Entry Fee ($)</Text>
              <TextInput
                style={styles.input}
                value={formData.entryFee}
                onChangeText={(text) => handleInputChange('entryFee', text)}
                placeholder="0"
                keyboardType="numeric"
              />
            </View>
          </View>

          {renderFormField(
            'Prize',
            'prize',
            formData.prize,
            'e.g., $1000, Trophy, etc.'
          )}

          {renderFormField(
            'Rules',
            'rules',
            formData.rules,
            'Enter rules separated by commas',
            false,
            true
          )}

          <View style={styles.locationContainer}>
            <Text style={styles.label}>Location</Text>
            {location ? (
              <View style={styles.locationInfo}>
                <Ionicons name="location" size={16} color={colors.primary} />
                <Text style={styles.locationText}>
                  {location.address}, {location.city}, {location.country}
                </Text>
              </View>
            ) : (
              <Text style={styles.locationError}>Location not available</Text>
            )}
          </View>

          <TouchableOpacity
            style={[styles.createButton, loading && styles.disabledButton]}
            onPress={handleCreateTournament}
            disabled={loading}
          >
            <Text style={styles.createButtonText}>
              {loading ? 'Creating...' : 'Create Tournament'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primary,
    padding: spacing.lg,
    paddingTop: spacing.xl,
  },
  backButton: {
    padding: spacing.sm,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.surface,
  },
  placeholder: {
    width: 40,
  },
  formContainer: {
    padding: spacing.lg,
  },
  inputContainer: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  required: {
    color: colors.error,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: 16,
    backgroundColor: colors.surface,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
  },
  locationContainer: {
    marginBottom: spacing.lg,
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  locationText: {
    fontSize: 14,
    color: colors.text,
    marginLeft: spacing.sm,
    flex: 1,
  },
  locationError: {
    fontSize: 14,
    color: colors.error,
    fontStyle: 'italic',
  },
  createButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    padding: spacing.lg,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  disabledButton: {
    backgroundColor: colors.textSecondary,
  },
  createButtonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default CreateTournamentScreen;
