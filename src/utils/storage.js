import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@baggage_records';

export const saveRecord = async (record) => {
  try {
    const existingRecords = await getAllRecords();
    const updatedRecords = [record, ...existingRecords];
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecords));
    return true;
  } catch (error) {
    console.error('Error saving record:', error);
    throw error;
  }
};

export const getAllRecords = async () => {
  try {
    const records = await AsyncStorage.getItem(STORAGE_KEY);
    return records ? JSON.parse(records) : [];
  } catch (error) {
    console.error('Error getting records:', error);
    return [];
  }
};

export const deleteRecord = async (recordId) => {
  try {
    const existingRecords = await getAllRecords();
    const updatedRecords = existingRecords.filter(
      (record) => record.id !== recordId
    );
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedRecords));
    return true;
  } catch (error) {
    console.error('Error deleting record:', error);
    throw error;
  }
};

export const clearAllRecords = async () => {
  try {
    await AsyncStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing records:', error);
    throw error;
  }
};

export const calculateDuration = (firstTime, lastTime) => {
  const first = new Date(firstTime);
  const last = new Date(lastTime);
  const diffMs = last - first;

  const minutes = Math.floor(diffMs / 60000);
  const seconds = Math.floor((diffMs % 60000) / 1000);

  return `${minutes}m ${seconds}s`;
};
