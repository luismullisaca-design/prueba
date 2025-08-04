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
  List,
  Chip,
  Divider,
  Searchbar,
  Text,
  Button,
} from 'react-native-paper';
import { useFocusEffect } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { MainTabParamList, ServiceRecord, User } from '../types';
import DataService from '../services/DataService';

type HistoryScreenNavigationProp = BottomTabNavigationProp<
  MainTabParamList,
  'History'
>;

interface Props {
  navigation: HistoryScreenNavigationProp;
}

const HistoryScreen: React.FC<Props> = ({ navigation }) => {
  const [user, setUser] = useState<User | null>(null);
  const [allServices, setAllServices] = useState<ServiceRecord[]>([]);
  const [filteredServices, setFilteredServices] = useState<ServiceRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [refreshing, setRefreshing] = useState(false);

  const dataService = DataService.getInstance();

  const loadServices = async () => {
    try {
      const currentUser = await dataService.getCurrentUser();
      setUser(currentUser);

      const services = await dataService.getServiceRecords();
      const userServices = services
        .filter(s => s.userId === currentUser?.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      
      setAllServices(userServices);
      setFilteredServices(userServices);
    } catch (error) {
      console.error('Error loading services:', error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadServices();
    }, [])
  );

  useEffect(() => {
    filterServices();
  }, [searchQuery, selectedStatus, allServices]);

  const filterServices = () => {
    let filtered = allServices;

    // Filter by status
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(service => service.status === selectedStatus);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(service =>
        service.passengerName.toLowerCase().includes(query) ||
        service.wheelchairCode.toLowerCase().includes(query) ||
        service.observations.toLowerCase().includes(query)
      );
    }

    setFilteredServices(filtered);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadServices();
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

  const getServiceTypeText = (serviceType: string) => {
    return serviceType === 'arrival' ? 'Llegada' : 'Salida';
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

  const formatDuration = (startTime?: Date, endTime?: Date) => {
    if (!startTime || !endTime) return 'N/A';
    
    const start = new Date(startTime);
    const end = new Date(endTime);
    const diffMs = end.getTime() - start.getTime();
    const diffMins = Math.round(diffMs / 60000);
    
    if (diffMins < 60) {
      return `${diffMins} min`;
    } else {
      const hours = Math.floor(diffMins / 60);
      const mins = diffMins % 60;
      return `${hours}h ${mins}m`;
    }
  };

  const statusOptions = [
    { key: 'all', label: 'Todos' },
    { key: 'pending', label: 'Pendiente' },
    { key: 'in-progress', label: 'En Progreso' },
    { key: 'completed', label: 'Completado' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Title style={styles.title}>Historial de Servicios</Title>
        
        <Searchbar
          placeholder="Buscar por pasajero, código o observaciones..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterContainer}
        >
          {statusOptions.map((option) => (
            <Chip
              key={option.key}
              selected={selectedStatus === option.key}
              onPress={() => setSelectedStatus(option.key)}
              style={styles.filterChip}
              selectedColor="#1976d2"
            >
              {option.label}
            </Chip>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredServices.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content>
              <Text style={styles.emptyText}>
                {searchQuery || selectedStatus !== 'all'
                  ? 'No se encontraron servicios con los filtros aplicados'
                  : 'No hay servicios registrados aún'}
              </Text>
              {!searchQuery && selectedStatus === 'all' && (
                <Button
                  mode="contained"
                  onPress={() => navigation.navigate('NewService')}
                  style={styles.emptyButton}
                >
                  Crear Primer Servicio
                </Button>
              )}
            </Card.Content>
          </Card>
        ) : (
          filteredServices.map((service) => (
            <Card key={service.id} style={styles.serviceCard}>
              <Card.Content>
                <View style={styles.serviceHeader}>
                  <View style={styles.serviceInfo}>
                    <Text style={styles.passengerName}>{service.passengerName}</Text>
                    <Text style={styles.serviceDetails}>
                      {service.wheelchairCode} • {getServiceTypeText(service.serviceType)}
                    </Text>
                  </View>
                  <Chip
                    style={{ backgroundColor: getStatusColor(service.status) }}
                    textStyle={{ color: 'white', fontSize: 12 }}
                  >
                    {getStatusText(service.status)}
                  </Chip>
                </View>

                <Divider style={styles.divider} />

                <View style={styles.serviceDetails}>
                  <List.Item
                    title="Fecha/Hora"
                    description={formatDate(service.createdAt)}
                    left={(props) => <List.Icon {...props} icon="calendar" />}
                    dense
                  />
                  
                  {service.startTime && (
                    <List.Item
                      title="Duración del viaje"
                      description={formatDuration(service.startTime, service.endTime)}
                      left={(props) => <List.Icon {...props} icon="clock" />}
                      dense
                    />
                  )}

                  {service.photos.length > 0 && (
                    <List.Item
                      title="Fotos adjuntas"
                      description={`${service.photos.length} foto${service.photos.length > 1 ? 's' : ''}`}
                      left={(props) => <List.Icon {...props} icon="camera" />}
                      dense
                    />
                  )}

                  {service.observations.trim() && (
                    <View style={styles.observationsContainer}>
                      <Text style={styles.observationsTitle}>Observaciones:</Text>
                      <Text style={styles.observationsText}>{service.observations}</Text>
                    </View>
                  )}
                </View>
              </Card.Content>
            </Card>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: 'white',
    padding: 16,
    elevation: 4,
  },
  title: {
    fontSize: 20,
    marginBottom: 16,
  },
  searchbar: {
    marginBottom: 16,
  },
  filterContainer: {
    flexDirection: 'row',
  },
  filterChip: {
    marginRight: 8,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  emptyCard: {
    elevation: 4,
    marginTop: 50,
  },
  emptyText: {
    textAlign: 'center',
    color: '#757575',
    fontSize: 16,
    marginBottom: 16,
  },
  emptyButton: {
    marginTop: 8,
  },
  serviceCard: {
    marginBottom: 16,
    elevation: 4,
  },
  serviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  serviceInfo: {
    flex: 1,
    marginRight: 8,
  },
  passengerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  serviceDetails: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  divider: {
    marginVertical: 8,
  },
  observationsContainer: {
    marginTop: 8,
    padding: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  observationsTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  observationsText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default HistoryScreen;