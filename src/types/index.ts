export interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  isAuthenticated: boolean;
}

export interface Airline {
  id: string;
  code: string;
  name: string;
}

export interface Flight {
  id: string;
  flightNumber: string;
  airlineId: string;
  airlineName: string;
  departureTime: string;
  arrivalTime: string;
  origin: string;
  destination: string;
  isArrival: boolean;
}

export interface WheelchairCode {
  id: string;
  code: string;
  description: string;
}

export interface ServiceRecord {
  id: string;
  userId: string;
  flightId: string;
  passengerName: string;
  wheelchairCode: string;
  serviceType: 'arrival' | 'departure';
  startTime?: Date;
  endTime?: Date;
  observations: string;
  photos: string[];
  status: 'pending' | 'in-progress' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}

export interface Photo {
  id: string;
  uri: string;
  fileName: string;
  fileSize: number;
  timestamp: Date;
}

export type RootStackParamList = {
  Login: undefined;
  Main: undefined;
  ServiceForm: {
    flight?: Flight;
  };
  PhotoGallery: {
    serviceId: string;
  };
};

export type MainTabParamList = {
  Dashboard: undefined;
  NewService: undefined;
  History: undefined;
  Profile: undefined;
};