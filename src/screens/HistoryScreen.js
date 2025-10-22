import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import {
  getAllRecords,
  deleteRecord,
  clearAllRecords,
  calculateDuration,
} from '../utils/storage';

export default function HistoryScreen({ navigation }) {
  const [records, setRecords] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    const allRecords = await getAllRecords();
    setRecords(allRecords);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRecords();
    setRefreshing(false);
  };

  const handleDeleteRecord = (recordId) => {
    Alert.alert(
      'Confirmar',
      '¿Estás seguro de que quieres eliminar este registro?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteRecord(recordId);
              await loadRecords();
              Alert.alert('Éxito', 'Registro eliminado');
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el registro');
            }
          },
        },
      ]
    );
  };

  const handleClearAll = () => {
    if (records.length === 0) {
      Alert.alert('Info', 'No hay registros para eliminar');
      return;
    }

    Alert.alert(
      'Confirmar',
      '¿Estás seguro de que quieres eliminar TODOS los registros?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar Todos',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAllRecords();
              await loadRecords();
              Alert.alert('Éxito', 'Todos los registros han sido eliminados');
            } catch (error) {
              Alert.alert('Error', 'No se pudieron eliminar los registros');
            }
          },
        },
      ]
    );
  };

  const formatDateTime = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatTime = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const renderRecord = ({ item }) => (
    <View style={styles.recordCard}>
      <View style={styles.recordHeader}>
        <Text style={styles.flightNumber}>{item.flightNumber}</Text>
        <TouchableOpacity
          onPress={() => handleDeleteRecord(item.id)}
          style={styles.deleteButton}
        >
          <Text style={styles.deleteButtonText}>✕</Text>
        </TouchableOpacity>
      </View>

      {item.origin !== 'N/A' && (
        <Text style={styles.origin}>Origen: {item.origin}</Text>
      )}

      <View style={styles.timesContainer}>
        <View style={styles.timeItem}>
          <Text style={styles.timeLabel}>Primera Maleta:</Text>
          <Text style={styles.timeValue}>{formatTime(item.firstBagTime)}</Text>
        </View>

        <View style={styles.timeItem}>
          <Text style={styles.timeLabel}>Última Maleta:</Text>
          <Text style={styles.timeValue}>{formatTime(item.lastBagTime)}</Text>
        </View>

        <View style={styles.durationContainer}>
          <Text style={styles.durationLabel}>Duración Total:</Text>
          <Text style={styles.durationValue}>
            {calculateDuration(item.firstBagTime, item.lastBagTime)}
          </Text>
        </View>
      </View>

      <Text style={styles.createdAt}>
        Registrado: {formatDateTime(item.createdAt)}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {records.length > 0 && (
        <View style={styles.header}>
          <Text style={styles.headerText}>
            Total de registros: {records.length}
          </Text>
          <TouchableOpacity
            style={styles.clearAllButton}
            onPress={handleClearAll}
          >
            <Text style={styles.clearAllButtonText}>Eliminar Todos</Text>
          </TouchableOpacity>
        </View>
      )}

      {records.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No hay registros guardados</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>Crear Nuevo Registro</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={records}
          renderItem={renderRecord}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  headerText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  clearAllButton: {
    backgroundColor: '#f44336',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 5,
  },
  clearAllButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  listContent: {
    padding: 15,
  },
  recordCard: {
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
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  flightNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  deleteButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#f44336',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  origin: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  timesContainer: {
    backgroundColor: '#f9f9f9',
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
  },
  timeItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  timeLabel: {
    fontSize: 14,
    color: '#555',
    fontWeight: '600',
  },
  timeValue: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: 'bold',
  },
  durationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  durationLabel: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
  },
  durationValue: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  createdAt: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
