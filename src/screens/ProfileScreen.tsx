import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  List,
  Divider,
  Button,
  Avatar,
  Text,
} from 'react-native-paper';
import { CompositeNavigationProp, useFocusEffect } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, MainTabParamList, ServiceRecord, User } from '../types';
import DataService from '../services/DataService';

type ProfileScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Profile'>,
  NativeStackNavigationProp<RootStackParamList>
>;

interface Props {
  navigation: ProfileScreenNavigationProp;
}

interface ServiceStats {
  total: number;
  completed: number;
  inProgress: number;
  pending: number;
  arrivals: number;
  departures: number;
}

const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<ServiceStats>({
    total: 0,
    completed: 0,
    inProgress: 0,
    pending: 0,
    arrivals: 0,
    departures: 0,
  });

  const dataService = DataService.getInstance();

  const loadUserData = async () => {
    try {
      const currentUser = await dataService.getCurrentUser();
      setUser(currentUser);

      if (currentUser) {
        const services = await dataService.getServiceRecords();
        const userServices = services.filter(s => s.userId === currentUser.id);

        const serviceStats: ServiceStats = {
          total: userServices.length,
          completed: userServices.filter(s => s.status === 'completed').length,
          inProgress: userServices.filter(s => s.status === 'in-progress').length,
          pending: userServices.filter(s => s.status === 'pending').length,
          arrivals: userServices.filter(s => s.serviceType === 'arrival').length,
          departures: userServices.filter(s => s.serviceType === 'departure').length,
        };

        setStats(serviceStats);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadUserData();
    }, [])
  );

  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro de que quieres cerrar sesión?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Cerrar Sesión',
          style: 'destructive',
          onPress: async () => {
            try {
              await dataService.logout();
              navigation.reset({
                index: 0,
                routes: [{ name: 'Login' }],
              });
            } catch (error) {
              Alert.alert('Error', 'Error al cerrar sesión');
            }
          },
        },
      ]
    );
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  const getCompletionRate = () => {
    if (stats.total === 0) return 0;
    return Math.round((stats.completed / stats.total) * 100);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        {/* Profile Header */}
        <Card style={styles.profileCard}>
          <Card.Content style={styles.profileContent}>
            <Avatar.Text 
              size={80} 
              label={user ? getInitials(user.name) : 'U'} 
              style={styles.avatar}
            />
            <View style={styles.userInfo}>
              <Title style={styles.userName}>{user?.name || 'Usuario'}</Title>
              <Paragraph style={styles.userEmail}>{user?.email || ''}</Paragraph>
              <Paragraph style={styles.userRole}>Operador de Sillas de Ruedas</Paragraph>
            </View>
          </Card.Content>
        </Card>

        {/* Statistics Card */}
        <Card style={styles.statsCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Estadísticas de Servicios</Title>
            
            <View style={styles.statsGrid}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{stats.total}</Text>
                <Text style={styles.statLabel}>Total</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: '#4caf50' }]}>{stats.completed}</Text>
                <Text style={styles.statLabel}>Completados</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: '#ff9800' }]}>{stats.inProgress}</Text>
                <Text style={styles.statLabel}>En Progreso</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: '#757575' }]}>{stats.pending}</Text>
                <Text style={styles.statLabel}>Pendientes</Text>
              </View>
            </View>

            <Divider style={styles.divider} />

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{stats.arrivals}</Text>
                <Text style={styles.statLabel}>Llegadas</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>{stats.departures}</Text>
                <Text style={styles.statLabel}>Salidas</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={[styles.statNumber, { color: '#1976d2' }]}>{getCompletionRate()}%</Text>
                <Text style={styles.statLabel}>Completados</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Menu Options */}
        <Card style={styles.menuCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Opciones</Title>
            
            <List.Item
              title="Ver Historial Completo"
              description="Revisar todos los servicios realizados"
              left={(props) => <List.Icon {...props} icon="history" />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
              onPress={() => navigation.navigate('History')}
            />
            
            <Divider />
            
            <List.Item
              title="Crear Nuevo Servicio"
              description="Registrar un nuevo servicio de silla de ruedas"
              left={(props) => <List.Icon {...props} icon="plus-circle" />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
              onPress={() => navigation.navigate('NewService')}
            />
            
            <Divider />
            
            <List.Item
              title="Información de la App"
              description="Versión 1.0.0 - Servicios de Sillas de Ruedas"
              left={(props) => <List.Icon {...props} icon="information" />}
            />
          </Card.Content>
        </Card>

        {/* Logout Button */}
        <Card style={styles.logoutCard}>
          <Card.Content>
            <Button
              mode="contained"
              onPress={handleLogout}
              style={[styles.logoutButton, { backgroundColor: '#f44336' }]}
              labelStyle={{ color: 'white' }}
            >
              Cerrar Sesión
            </Button>
          </Card.Content>
        </Card>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 16,
  },
  profileCard: {
    marginBottom: 16,
    elevation: 4,
  },
  profileContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    backgroundColor: '#1976d2',
    marginRight: 16,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  userRole: {
    fontSize: 14,
    color: '#1976d2',
    fontWeight: '500',
  },
  statsCard: {
    marginBottom: 16,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  divider: {
    marginVertical: 16,
  },
  menuCard: {
    marginBottom: 16,
    elevation: 4,
  },
  logoutCard: {
    elevation: 4,
  },
  logoutButton: {
    paddingVertical: 8,
  },
});

export default ProfileScreen;