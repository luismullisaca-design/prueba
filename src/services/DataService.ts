import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Airline, Flight, WheelchairCode, ServiceRecord } from '../types';

class DataService {
  private static instance: DataService;

  private constructor() {}

  public static getInstance(): DataService {
    if (!DataService.instance) {
      DataService.instance = new DataService();
    }
    return DataService.instance;
  }

  // User Management
  async saveUser(user: User): Promise<void> {
    await AsyncStorage.setItem('current_user', JSON.stringify(user));
  }

  async getCurrentUser(): Promise<User | null> {
    const userData = await AsyncStorage.getItem('current_user');
    return userData ? JSON.parse(userData) : null;
  }

  async logout(): Promise<void> {
    await AsyncStorage.removeItem('current_user');
  }

  // Service Records
  async saveServiceRecord(record: ServiceRecord): Promise<void> {
    const records = await this.getServiceRecords();
    const existingIndex = records.findIndex(r => r.id === record.id);
    
    if (existingIndex >= 0) {
      records[existingIndex] = record;
    } else {
      records.push(record);
    }
    
    await AsyncStorage.setItem('service_records', JSON.stringify(records));
  }

  async getServiceRecords(): Promise<ServiceRecord[]> {
    const data = await AsyncStorage.getItem('service_records');
    return data ? JSON.parse(data) : [];
  }

  async getServiceRecord(id: string): Promise<ServiceRecord | null> {
    const records = await this.getServiceRecords();
    return records.find(r => r.id === id) || null;
  }

  // Airlines (Mock data for now)
  async getAirlines(): Promise<Airline[]> {
    return [
      { id: '1', code: 'AA', name: 'American Airlines' },
      { id: '2', code: 'UA', name: 'United Airlines' },
      { id: '3', code: 'DL', name: 'Delta Airlines' },
      { id: '4', code: 'LH', name: 'Lufthansa' },
      { id: '5', code: 'BA', name: 'British Airways' },
      { id: '6', code: 'AF', name: 'Air France' },
      { id: '7', code: 'IB', name: 'Iberia' },
      { id: '8', code: 'VY', name: 'Vueling' },
    ];
  }

  // Flights (Mock data based on airline)
  async getFlights(airlineId: string, isArrival: boolean): Promise<Flight[]> {
    const airlines = await this.getAirlines();
    const airline = airlines.find(a => a.id === airlineId);
    
    if (!airline) return [];

    const baseFlights = [
      { number: '101', time: '08:00', origin: 'MAD', destination: 'BCN' },
      { number: '202', time: '10:30', origin: 'BCN', destination: 'MAD' },
      { number: '303', time: '14:15', origin: 'MAD', destination: 'LHR' },
      { number: '404', time: '16:45', origin: 'LHR', destination: 'MAD' },
      { number: '505', time: '19:20', origin: 'MAD', destination: 'CDG' },
      { number: '606', time: '21:30', origin: 'CDG', destination: 'MAD' },
    ];

    return baseFlights.map((flight, index) => ({
      id: `${airlineId}-${flight.number}`,
      flightNumber: `${airline.code}${flight.number}`,
      airlineId,
      airlineName: airline.name,
      departureTime: flight.time,
      arrivalTime: flight.time,
      origin: isArrival ? flight.destination : flight.origin,
      destination: isArrival ? flight.origin : flight.destination,
      isArrival,
    }));
  }

  // Wheelchair Codes
  async getWheelchairCodes(): Promise<WheelchairCode[]> {
    return [
      { id: '1', code: 'WCH001', description: 'Silla estándar - Terminal' },
      { id: '2', code: 'WCH002', description: 'Silla estándar - Puerta' },
      { id: '3', code: 'WCH003', description: 'Silla especial - Discapacidad' },
      { id: '4', code: 'WCH004', description: 'Silla eléctrica' },
      { id: '5', code: 'WCH005', description: 'Silla pediátrica' },
      { id: '6', code: 'WCH006', description: 'Silla con oxígeno' },
    ];
  }

  // Generate unique ID
  generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }
}

export default DataService;