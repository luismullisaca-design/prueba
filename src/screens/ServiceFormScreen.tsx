import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import {
  Card,
  Title,
  TextInput,
  Button,
  RadioButton,
  List,
  Chip,
  Divider,
  Modal,
  Portal,
  Surface,
  Text,
} from 'react-native-paper';
import { launchImageLibrary, launchCamera, ImagePickerResponse, MediaType } from 'react-native-image-picker';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, MainTabParamList, Airline, Flight, WheelchairCode, ServiceRecord, User } from '../types';
import DataService from '../services/DataService';

type ServiceFormScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'NewService'>,
  NativeStackNavigationProp<RootStackParamList>
>;

interface Props {
  navigation: ServiceFormScreenNavigationProp;
}

const ServiceFormScreen: React.FC<Props> = ({ navigation }) => {
  const [user, setUser] = useState<User | null>(null);
  const [airlines, setAirlines] = useState<Airline[]>([]);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [wheelchairCodes, setWheelchairCodes] = useState<WheelchairCode[]>([]);
  
  // Form state
  const [selectedAirline, setSelectedAirline] = useState<Airline | null>(null);
  const [serviceType, setServiceType] = useState<'arrival' | 'departure'>('arrival');
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [passengerName, setPassengerName] = useState('');
  const [selectedWheelchairCode, setSelectedWheelchairCode] = useState<WheelchairCode | null>(null);
  const [observations, setObservations] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [tripStarted, setTripStarted] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [endTime, setEndTime] = useState<Date | null>(null);

  // Modal states
  const [airlineModalVisible, setAirlineModalVisible] = useState(false);
  const [flightModalVisible, setFlightModalVisible] = useState(false);
  const [wheelchairModalVisible, setWheelchairModalVisible] = useState(false);
  const [photoModalVisible, setPhotoModalVisible] = useState(false);

  const [loading, setLoading] = useState(false);

  const dataService = DataService.getInstance();

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (selectedAirline) {
      loadFlights();
    }
  }, [selectedAirline, serviceType]);

  const loadInitialData = async () => {
    try {
      const currentUser = await dataService.getCurrentUser();
      setUser(currentUser);

      const airlinesData = await dataService.getAirlines();
      setAirlines(airlinesData);

      const wheelchairCodesData = await dataService.getWheelchairCodes();
      setWheelchairCodes(wheelchairCodesData);
    } catch (error) {
      console.error('Error loading initial data:', error);
    }
  };

  const loadFlights = async () => {
    if (!selectedAirline) return;

    try {
      const flightsData = await dataService.getFlights(selectedAirline.id, serviceType === 'arrival');
      setFlights(flightsData);
      setSelectedFlight(null);
    } catch (error) {
      console.error('Error loading flights:', error);
    }
  };

  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Permiso de Cámara',
            message: 'La app necesita acceso a la cámara para tomar fotos',
            buttonNeutral: 'Preguntar Después',
            buttonNegative: 'Cancelar',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn(err);
        return false;
      }
    }
    return true;
  };

  const handleTakePhoto = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Alert.alert('Error', 'Se requiere permiso de cámara');
      return;
    }

    launchCamera(
      {
        mediaType: 'photo' as MediaType,
        quality: 0.8,
        includeBase64: false,
      },
      (response: ImagePickerResponse) => {
        if (response.assets && response.assets[0]) {
          setPhotos([...photos, response.assets[0].uri!]);
        }
        setPhotoModalVisible(false);
      }
    );
  };

  const handleSelectPhoto = () => {
    launchImageLibrary(
      {
        mediaType: 'photo' as MediaType,
        quality: 0.8,
        includeBase64: false,
      },
      (response: ImagePickerResponse) => {
        if (response.assets && response.assets[0]) {
          setPhotos([...photos, response.assets[0].uri!]);
        }
        setPhotoModalVisible(false);
      }
    );
  };

  const handleStartTrip = () => {
    setTripStarted(true);
    setStartTime(new Date());
  };

  const handleEndTrip = () => {
    setEndTime(new Date());
  };

  const handleSaveService = async () => {
    if (!selectedAirline || !selectedFlight || !passengerName.trim() || !selectedWheelchairCode || !user) {
      Alert.alert('Error', 'Por favor complete todos los campos requeridos');
      return;
    }

    setLoading(true);

    try {
      const serviceRecord: ServiceRecord = {
        id: dataService.generateId(),
        userId: user.id,
        flightId: selectedFlight.id,
        passengerName: passengerName.trim(),
        wheelchairCode: selectedWheelchairCode.code,
        serviceType,
        startTime,
        endTime,
        observations: observations.trim(),
        photos,
        status: endTime ? 'completed' : tripStarted ? 'in-progress' : 'pending',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await dataService.saveServiceRecord(serviceRecord);
      
      Alert.alert(
        'Éxito',
        'Servicio guardado correctamente',
        [
          {
            text: 'OK',
            onPress: () => {
              // Reset form
              setSelectedAirline(null);
              setSelectedFlight(null);
              setPassengerName('');
              setSelectedWheelchairCode(null);
              setObservations('');
              setPhotos([]);
              setTripStarted(false);
              setStartTime(null);
              setEndTime(null);
              navigation.navigate('Dashboard');
            },
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Error al guardar el servicio');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Card style={styles.card}>
          <Card.Content>
            <Title>Nuevo Servicio</Title>
            
            {/* Airline Selection */}
            <Text style={styles.label}>Aerolínea *</Text>
            <Button
              mode="outlined"
              onPress={() => setAirlineModalVisible(true)}
              style={styles.selectorButton}
            >
              {selectedAirline ? selectedAirline.name : 'Seleccionar Aerolínea'}
            </Button>

            {/* Service Type */}
            <Text style={styles.label}>Tipo de Servicio *</Text>
            <RadioButton.Group
              onValueChange={(value) => setServiceType(value as 'arrival' | 'departure')}
              value={serviceType}
            >
              <View style={styles.radioRow}>
                <RadioButton.Item label="Llegada" value="arrival" />
                <RadioButton.Item label="Salida" value="departure" />
              </View>
            </RadioButton.Group>

            {/* Flight Selection */}
            <Text style={styles.label}>Vuelo *</Text>
            <Button
              mode="outlined"
              onPress={() => setFlightModalVisible(true)}
              disabled={!selectedAirline}
              style={styles.selectorButton}
            >
              {selectedFlight ? `${selectedFlight.flightNumber} - ${selectedFlight.origin} → ${selectedFlight.destination}` : 'Seleccionar Vuelo'}
            </Button>

            {/* Passenger Name */}
            <TextInput
              label="Nombre del Pasajero *"
              value={passengerName}
              onChangeText={setPassengerName}
              mode="outlined"
              style={styles.input}
            />

            {/* Wheelchair Code */}
            <Text style={styles.label}>Código de Silla *</Text>
            <Button
              mode="outlined"
              onPress={() => setWheelchairModalVisible(true)}
              style={styles.selectorButton}
            >
              {selectedWheelchairCode ? `${selectedWheelchairCode.code} - ${selectedWheelchairCode.description}` : 'Seleccionar Código'}
            </Button>

            {/* Trip Controls */}
            <View style={styles.tripSection}>
              <Title style={styles.sectionTitle}>Control de Viaje</Title>
              
              {!tripStarted ? (
                <Button
                  mode="contained"
                  onPress={handleStartTrip}
                  style={[styles.tripButton, { backgroundColor: '#4caf50' }]}
                >
                  Iniciar Viaje
                </Button>
              ) : (
                <View>
                  <Text style={styles.timeText}>
                    Iniciado: {startTime ? formatTime(startTime) : ''}
                  </Text>
                  {!endTime ? (
                    <Button
                      mode="contained"
                      onPress={handleEndTrip}
                      style={[styles.tripButton, { backgroundColor: '#f44336' }]}
                    >
                      Finalizar Viaje
                    </Button>
                  ) : (
                    <Text style={styles.timeText}>
                      Finalizado: {formatTime(endTime)}
                    </Text>
                  )}
                </View>
              )}
            </View>

            {/* Observations */}
            <TextInput
              label="Observaciones"
              value={observations}
              onChangeText={setObservations}
              mode="outlined"
              multiline
              numberOfLines={3}
              style={styles.input}
            />

            {/* Photos */}
            <View style={styles.photoSection}>
              <Text style={styles.label}>Fotos ({photos.length})</Text>
              <Button
                mode="outlined"
                onPress={() => setPhotoModalVisible(true)}
                style={styles.photoButton}
              >
                Agregar Foto
              </Button>
              
              {photos.length > 0 && (
                <View style={styles.photoChips}>
                  {photos.map((photo, index) => (
                    <Chip
                      key={index}
                      onClose={() => setPhotos(photos.filter((_, i) => i !== index))}
                      style={styles.photoChip}
                    >
                      Foto {index + 1}
                    </Chip>
                  ))}
                </View>
              )}
            </View>

            {/* Save Button */}
            <Button
              mode="contained"
              onPress={handleSaveService}
              loading={loading}
              disabled={loading}
              style={styles.saveButton}
            >
              Guardar Servicio
            </Button>
          </Card.Content>
        </Card>
      </View>

      {/* Modals */}
      <Portal>
        {/* Airline Modal */}
        <Modal
          visible={airlineModalVisible}
          onDismiss={() => setAirlineModalVisible(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <Surface style={styles.modalSurface}>
            <Title>Seleccionar Aerolínea</Title>
            <ScrollView style={styles.modalScroll}>
              {airlines.map((airline) => (
                <List.Item
                  key={airline.id}
                  title={airline.name}
                  description={airline.code}
                  onPress={() => {
                    setSelectedAirline(airline);
                    setAirlineModalVisible(false);
                  }}
                />
              ))}
            </ScrollView>
          </Surface>
        </Modal>

        {/* Flight Modal */}
        <Modal
          visible={flightModalVisible}
          onDismiss={() => setFlightModalVisible(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <Surface style={styles.modalSurface}>
            <Title>Seleccionar Vuelo</Title>
            <ScrollView style={styles.modalScroll}>
              {flights.map((flight) => (
                <List.Item
                  key={flight.id}
                  title={flight.flightNumber}
                  description={`${flight.origin} → ${flight.destination} - ${flight.departureTime}`}
                  onPress={() => {
                    setSelectedFlight(flight);
                    setFlightModalVisible(false);
                  }}
                />
              ))}
            </ScrollView>
          </Surface>
        </Modal>

        {/* Wheelchair Code Modal */}
        <Modal
          visible={wheelchairModalVisible}
          onDismiss={() => setWheelchairModalVisible(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <Surface style={styles.modalSurface}>
            <Title>Seleccionar Código de Silla</Title>
            <ScrollView style={styles.modalScroll}>
              {wheelchairCodes.map((code) => (
                <List.Item
                  key={code.id}
                  title={code.code}
                  description={code.description}
                  onPress={() => {
                    setSelectedWheelchairCode(code);
                    setWheelchairModalVisible(false);
                  }}
                />
              ))}
            </ScrollView>
          </Surface>
        </Modal>

        {/* Photo Modal */}
        <Modal
          visible={photoModalVisible}
          onDismiss={() => setPhotoModalVisible(false)}
          contentContainerStyle={styles.modalContainer}
        >
          <Surface style={styles.modalSurface}>
            <Title>Agregar Foto</Title>
            <Button
              mode="contained"
              onPress={handleTakePhoto}
              style={styles.photoOption}
            >
              Tomar Foto
            </Button>
            <Button
              mode="outlined"
              onPress={handleSelectPhoto}
              style={styles.photoOption}
            >
              Seleccionar de Galería
            </Button>
            <Button
              mode="text"
              onPress={() => setPhotoModalVisible(false)}
              style={styles.photoOption}
            >
              Cancelar
            </Button>
          </Surface>
        </Modal>
      </Portal>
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
  card: {
    elevation: 4,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
    color: '#333',
  },
  input: {
    marginBottom: 12,
  },
  selectorButton: {
    marginBottom: 12,
    justifyContent: 'flex-start',
  },
  radioRow: {
    flexDirection: 'row',
  },
  tripSection: {
    marginVertical: 16,
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 18,
    marginBottom: 12,
  },
  tripButton: {
    marginTop: 8,
  },
  timeText: {
    fontSize: 16,
    marginVertical: 4,
  },
  photoSection: {
    marginTop: 16,
  },
  photoButton: {
    marginBottom: 12,
  },
  photoChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  photoChip: {
    margin: 4,
  },
  saveButton: {
    marginTop: 24,
    paddingVertical: 8,
  },
  modalContainer: {
    justifyContent: 'center',
    margin: 20,
  },
  modalSurface: {
    padding: 20,
    borderRadius: 8,
  },
  modalScroll: {
    maxHeight: 400,
  },
  photoOption: {
    marginVertical: 8,
  },
});

export default ServiceFormScreen;