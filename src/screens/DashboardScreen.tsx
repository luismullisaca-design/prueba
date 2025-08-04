import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import {
  Card,
  Title,
  Paragraph,
  Button,
  List,
  Chip,
  Divider,
} from 'react-native-paper';
import { CompositeNavigationProp, useFocusEffect } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, MainTabParamList, ServiceRecord, User } from '../types';
import DataService from '../services/DataService';

type DashboardScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Dashboard'>,
  NativeStackNavigationProp<RootStackParamList>
>;

interface Props {
  navigation: DashboardScreenNavigationProp;
}

const DashboardScreen: React.FC<Props> = ({ navigation }) => {
  const [user, setUser] = useState<User | null>(null);
  const [recentServices, setRecentServices] = useState<ServiceRecord[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const dataService = DataService.getInstance();

  const loadData = async () => {
    try {
      const currentUser = await dataService.getCurrentUser();
      setUser(currentUser);

      const services = await dataService.getServiceRecords();
      const userServices = services
        .filter(s => s.userId === currentUser?.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5);
      
      setRecentServices(userServices);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return '#4caf50';
      case 'in-progress':
        return '#ff9800';
      default:
        return '#757575';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Completado';
      case 'in-progress':
        return 'En Progreso';
      default:
        return 'Pendiente';
    }
  };

  const formatDate = (date: Date | string) => {
    const d = new Date(date);
    return d.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.content}>
        <Card style={styles.welcomeCard}>
          <Card.Content>
            <Title>Bienvenido, {user?.name}</Title>
            <Paragraph>Panel de control de servicios de sillas de ruedas</Paragraph>
          </Card.Content>
        </Card>

        <Card style={styles.quickActionsCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Acciones Rápidas</Title>
            <View style={styles.buttonRow}>
              <Button
                mode="contained"
                onPress={() => navigation.navigate('NewService')}
                style={[styles.quickButton, { backgroundColor: '#1976d2' }]}
                labelStyle={styles.buttonLabel}
              >
                Nuevo Servicio
              </Button>
              <Button
                mode="outlined"
                onPress={() => navigation.navigate('History')}
                style={styles.quickButton}
                labelStyle={styles.buttonLabel}
              >
                Ver Historial
              </Button>
            </View>
          </Card.Content>
        </Card>

        <Card style={styles.recentCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Servicios Recientes</Title>
            {recentServices.length === 0 ? (
              <Paragraph style={styles.emptyText}>
                No hay servicios registrados aún
              </Paragraph>
            ) : (
              recentServices.map((service) => (
                <View key={service.id}>
                  <List.Item
                    title={`Pasajero: ${service.passengerName}`}
                    description={`${service.wheelchairCode} - ${formatDate(service.createdAt)}`}
                    left={(props) => (
                      <List.Icon
                        {...props}
                        icon={service.serviceType === 'arrival' ? 'airplane-landing' : 'airplane-takeoff'}
                      />
                    )}
                    right={() => (
                      <Chip
                        style={{ backgroundColor: getStatusColor(service.status) }}
                        textStyle={{ color: 'white', fontSize: 12 }}
                      >
                        {getStatusText(service.status)}
                      </Chip>
                    )}
                  />
                  <Divider />
                </View>
              ))
            )}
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
  welcomeCard: {
    marginBottom: 16,
    elevation: 4,
  },
  quickActionsCard: {
    marginBottom: 16,
    elevation: 4,
  },
  recentCard: {
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickButton: {
    flex: 0.48,
  },
  buttonLabel: {
    fontSize: 14,
  },
  emptyText: {
    textAlign: 'center',
    color: '#757575',
    fontStyle: 'italic',
  },
});

export default DashboardScreen;