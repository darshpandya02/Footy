import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Picker,
} from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { colors, spacing, borderRadius } from '../../constants/theme';
import { PLAYER_POSITIONS } from '../../constants';

interface RegisterScreenProps {
  navigation: any;
}

const RegisterScreen: React.FC<RegisterScreenProps> = ({ navigation }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    profileType: 'Player' as 'Player' | 'Team' | 'Tournament',
    // Player specific fields
    position: 'Striker',
    height: '',
    weight: '',
    // Team specific fields
    teamName: '',
    foundedYear: '',
    // Tournament specific fields
    tournamentName: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleRegister = async () => {
    if (!formData.email || !formData.password || !formData.name) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    try {
      setLoading(true);
      
      const additionalData: any = {};
      
      if (formData.profileType === 'Player') {
        additionalData.position = formData.position;
        additionalData.height = parseInt(formData.height) || 0;
        additionalData.weight = parseInt(formData.weight) || 0;
        additionalData.stats = {
          totalGoals: 0,
          totalAssists: 0,
          totalMatches: 0,
          totalMinutes: 0,
          yellowCards: 0,
          redCards: 0,
        };
        additionalData.isFreeAgent = true;
      } else if (formData.profileType === 'Team') {
        additionalData.teamName = formData.teamName;
        additionalData.foundedYear = parseInt(formData.foundedYear) || new Date().getFullYear();
        additionalData.players = [];
        additionalData.teamStats = {
          totalMatches: 0,
          wins: 0,
          draws: 0,
          losses: 0,
          goalsFor: 0,
          goalsAgainst: 0,
          currentStreak: 'win',
          streakCount: 0,
        };
        additionalData.isActive = true;
      } else if (formData.profileType === 'Tournament') {
        additionalData.tournamentName = formData.tournamentName;
        additionalData.description = formData.description;
        additionalData.maxTeams = 16;
        additionalData.currentTeams = 0;
        additionalData.teams = [];
        additionalData.fixtures = [];
        additionalData.status = 'upcoming';
        additionalData.isPublic = true;
      }

      await register({
        email: formData.email,
        password: formData.password,
        name: formData.name,
        profileType: formData.profileType,
        additionalData,
      });
    } catch (error) {
      Alert.alert('Registration Failed', 'Please try again');
    } finally {
      setLoading(false);
    }
  };

  const renderProfileSpecificFields = () => {
    switch (formData.profileType) {
      case 'Player':
        return (
          <>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Position</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={formData.position}
                  onValueChange={(value) => handleInputChange('position', value)}
                  style={styles.picker}
                >
                  {PLAYER_POSITIONS.map((position) => (
                    <Picker.Item key={position} label={position} value={position} />
                  ))}
                </Picker>
              </View>
            </View>
            <View style={styles.row}>
              <View style={[styles.inputContainer, { flex: 1, marginRight: spacing.sm }]}>
                <Text style={styles.label}>Height (cm)</Text>
                <TextInput
                  style={styles.input}
                  value={formData.height}
                  onChangeText={(value) => handleInputChange('height', value)}
                  placeholder="180"
                  keyboardType="numeric"
                />
              </View>
              <View style={[styles.inputContainer, { flex: 1, marginLeft: spacing.sm }]}>
                <Text style={styles.label}>Weight (kg)</Text>
                <TextInput
                  style={styles.input}
                  value={formData.weight}
                  onChangeText={(value) => handleInputChange('weight', value)}
                  placeholder="75"
                  keyboardType="numeric"
                />
              </View>
            </View>
          </>
        );
      case 'Team':
        return (
          <>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Team Name</Text>
              <TextInput
                style={styles.input}
                value={formData.teamName}
                onChangeText={(value) => handleInputChange('teamName', value)}
                placeholder="Enter team name"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Founded Year</Text>
              <TextInput
                style={styles.input}
                value={formData.foundedYear}
                onChangeText={(value) => handleInputChange('foundedYear', value)}
                placeholder="2020"
                keyboardType="numeric"
              />
            </View>
          </>
        );
      case 'Tournament':
        return (
          <>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Tournament Name</Text>
              <TextInput
                style={styles.input}
                value={formData.tournamentName}
                onChangeText={(value) => handleInputChange('tournamentName', value)}
                placeholder="Enter tournament name"
              />
            </View>
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={formData.description}
                onChangeText={(value) => handleInputChange('description', value)}
                placeholder="Enter tournament description"
                multiline
                numberOfLines={3}
              />
            </View>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Text style={styles.logo}>⚽</Text>
          <Text style={styles.appName}>Footy</Text>
          <Text style={styles.subtitle}>Join the local football community</Text>
        </View>

        <View style={styles.formContainer}>
          <Text style={styles.title}>Create Account</Text>
          
          <View style={styles.inputContainer}>
            <Text style={styles.label}>Profile Type *</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={formData.profileType}
                onValueChange={(value) => handleInputChange('profileType', value)}
                style={styles.picker}
              >
                <Picker.Item label="Player" value="Player" />
                <Picker.Item label="Team" value="Team" />
                <Picker.Item label="Tournament" value="Tournament" />
              </Picker>
            </View>
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Name *</Text>
            <TextInput
              style={styles.input}
              value={formData.name}
              onChangeText={(value) => handleInputChange('name', value)}
              placeholder="Enter your name"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Email *</Text>
            <TextInput
              style={styles.input}
              value={formData.email}
              onChangeText={(value) => handleInputChange('email', value)}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Password *</Text>
            <TextInput
              style={styles.input}
              value={formData.password}
              onChangeText={(value) => handleInputChange('password', value)}
              placeholder="Enter your password"
              secureTextEntry
            />
          </View>

          <View style={styles.inputContainer}>
            <Text style={styles.label}>Confirm Password *</Text>
            <TextInput
              style={styles.input}
              value={formData.confirmPassword}
              onChangeText={(value) => handleInputChange('confirmPassword', value)}
              placeholder="Confirm your password"
              secureTextEntry
            />
          </View>

          {renderProfileSpecificFields()}

          <TouchableOpacity
            style={[styles.registerButton, loading && styles.disabledButton]}
            onPress={handleRegister}
            disabled={loading}
          >
            <Text style={styles.registerButtonText}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={styles.loginButtonText}>
              Already have an account? Sign In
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
  scrollContainer: {
    flexGrow: 1,
    padding: spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.lg,
    marginTop: spacing.xl,
  },
  logo: {
    fontSize: 48,
    marginBottom: spacing.sm,
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  formContainer: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.lg,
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
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    fontSize: 16,
    backgroundColor: colors.background,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    backgroundColor: colors.background,
  },
  picker: {
    height: 50,
  },
  row: {
    flexDirection: 'row',
  },
  registerButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  disabledButton: {
    backgroundColor: colors.textSecondary,
  },
  registerButtonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: 'bold',
  },
  loginButton: {
    alignItems: 'center',
    marginTop: spacing.md,
  },
  loginButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default RegisterScreen;
