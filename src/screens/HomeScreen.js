import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Platform,
} from 'react-native';
import { saveRecord } from '../utils/storage';

export default function HomeScreen({ navigation }) {
  const [flightNumber, setFlightNumber] = useState('');
  const [origin, setOrigin] = useState('');
  const [firstBagTime, setFirstBagTime] = useState(null);
  const [lastBagTime, setLastBagTime] = useState(null);

  const getCurrentTime = () => {
    const now = new Date();
    return now.toISOString();
  };

  const formatTime = (isoString) => {
    if (!isoString) return '--:--:--';
    const date = new Date(isoString);
    return date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const handleRegisterFirstBag = () => {
    if (!flightNumber.trim()) {
      Alert.alert('Error', 'Por favor ingresa el número de vuelo');
      return;
    }
    const time = getCurrentTime();
    setFirstBagTime(time);
    Alert.alert('Éxito', 'Primera maleta registrada');
  };

  const handleRegisterLastBag = () => {
    if (!flightNumber.trim()) {
      Alert.alert('Error', 'Por favor ingresa el número de vuelo');
      return;
    }
    if (!firstBagTime) {
      Alert.alert('Error', 'Primero debes registrar la primera maleta');
      return;
    }
    const time = getCurrentTime();
    setLastBagTime(time);
    Alert.alert('Éxito', 'Última maleta registrada');
  };

  const handleSaveRecord = async () => {
    if (!flightNumber.trim()) {
      Alert.alert('Error', 'Por favor ingresa el número de vuelo');
      return;
    }
    if (!firstBagTime || !lastBagTime) {
      Alert.alert('Error', 'Debes registrar ambas maletas antes de guardar');
      return;
    }

    const record = {
      id: Date.now().toString(),
      flightNumber: flightNumber.trim(),
      origin: origin.trim() || 'N/A',
      firstBagTime,
      lastBagTime,
      createdAt: new Date().toISOString(),
    };

    try {
      await saveRecord(record);
      Alert.alert('Éxito', 'Registro guardado correctamente', [
        {
          text: 'OK',
          onPress: () => {
            setFlightNumber('');
            setOrigin('');
            setFirstBagTime(null);
            setLastBagTime(null);
          },
        },
      ]);
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el registro');
    }
  };

  const handleReset = () => {
    setFlightNumber('');
    setOrigin('');
    setFirstBagTime(null);
    setLastBagTime(null);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Registro de Tiempos de Maletas</Text>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Número de Vuelo *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej: AA1234"
            value={flightNumber}
            onChangeText={setFlightNumber}
            autoCapitalize="characters"
          />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.label}>Origen</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej: Madrid"
            value={origin}
            onChangeText={setOrigin}
          />
        </View>

        <View style={styles.timeSection}>
          <Text style={styles.sectionTitle}>Tiempos Registrados</Text>

          <View style={styles.timeCard}>
            <Text style={styles.timeLabel}>Primera Maleta:</Text>
            <Text style={styles.timeValue}>{formatTime(firstBagTime)}</Text>
            <TouchableOpacity
              style={[styles.button, styles.primaryButton]}
              onPress={handleRegisterFirstBag}
            >
              <Text style={styles.buttonText}>
                {firstBagTime ? 'Re-registrar Primera' : 'Registrar Primera'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.timeCard}>
            <Text style={styles.timeLabel}>Última Maleta:</Text>
            <Text style={styles.timeValue}>{formatTime(lastBagTime)}</Text>
            <TouchableOpacity
              style={[
                styles.button,
                styles.primaryButton,
                !firstBagTime && styles.buttonDisabled,
              ]}
              onPress={handleRegisterLastBag}
              disabled={!firstBagTime}
            >
              <Text style={styles.buttonText}>
                {lastBagTime ? 'Re-registrar Última' : 'Registrar Última'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[
              styles.button,
              styles.successButton,
              (!firstBagTime || !lastBagTime) && styles.buttonDisabled,
            ]}
            onPress={handleSaveRecord}
            disabled={!firstBagTime || !lastBagTime}
          >
            <Text style={styles.buttonText}>Guardar Registro</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={handleReset}
          >
            <Text style={styles.buttonText}>Limpiar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.infoButton]}
            onPress={() => navigation.navigate('History')}
          >
            <Text style={styles.buttonText}>Ver Historial</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 15,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#555',
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  timeSection: {
    marginTop: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  timeCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  timeLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#555',
    marginBottom: 5,
  },
  timeValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 10,
  },
  actionButtons: {
    marginTop: 10,
  },
  button: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryButton: {
    backgroundColor: '#2196F3',
  },
  successButton: {
    backgroundColor: '#4CAF50',
  },
  secondaryButton: {
    backgroundColor: '#757575',
  },
  infoButton: {
    backgroundColor: '#FF9800',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
