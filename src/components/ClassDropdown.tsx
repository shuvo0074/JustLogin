import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import type { AppDispatch } from '../store';
import { 
  selectAvailableClasses, 
  selectSelectedClassToBook, 
  selectClassesLoading, 
  setSelectedClassToBook 
} from '../store/slices/businessesSlice';
import { Class } from '../types/business';
import { useLanguage } from '../contexts/LanguageContext';

interface ClassDropdownProps {
  style?: any;
}

const ClassDropdown: React.FC<ClassDropdownProps> = ({ style }) => {
  const dispatch = useDispatch<AppDispatch>();
  const availableClasses = useSelector(selectAvailableClasses);
  const selectedClassToBook = useSelector(selectSelectedClassToBook);
  const classesLoading = useSelector(selectClassesLoading);
  const { t } = useLanguage();
  
  const [isOpen, setIsOpen] = useState(false);

  const handleSelectClass = (classItem: Class) => {
    dispatch(setSelectedClassToBook(classItem));
    setIsOpen(false);
  };

  const formatClassTime = (classItem: Class) => {
    const date = new Date(classItem.date);
    const startTime = classItem.startTime;
    const endTime = classItem.endTime;
    
    return `${date.toLocaleDateString()} • ${startTime} - ${endTime}`;
  };

  const renderClassItem = ({ item }: { item: Class }) => (
    <TouchableOpacity
      style={[
        styles.dropdownItem,
        selectedClassToBook?.id === item.id && styles.selectedItem
      ]}
      onPress={() => handleSelectClass(item)}
    >
      <Text style={[
        styles.itemText,
        selectedClassToBook?.id === item.id && styles.selectedItemText
      ]}>
        {item.name}
      </Text>
      <Text style={[
        styles.itemTime,
        selectedClassToBook?.id === item.id && styles.selectedItemTime
      ]}>
        {formatClassTime(item)}
      </Text>
      {item.instructor && (
        <Text style={[
          styles.itemInstructor,
          selectedClassToBook?.id === item.id && styles.selectedItemInstructor
        ]}>
          Instructor: {item.instructor}
        </Text>
      )}
      <Text style={[
        styles.itemCapacity,
        selectedClassToBook?.id === item.id && styles.selectedItemCapacity
      ]}>
        {item.bookedCount}/{item.capacity} spots booked
      </Text>
    </TouchableOpacity>
  );

  if (classesLoading) {
    return (
      <View style={[styles.container, style]}>
        <ActivityIndicator size="small" color="#e96315" />
        <Text style={styles.loadingText}>Loading classes...</Text>
      </View>
    );
  }

  if (availableClasses.length === 0) {
    return (
      <View style={[styles.container, style]}>
        <Text style={styles.noClassesText}>No classes available</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity
        style={styles.dropdownButton}
        onPress={() => setIsOpen(true)}
      >
        <View style={styles.buttonContent}>
          <View style={styles.buttonTextContainer}>
            <Text style={styles.buttonLabel}>Select Class</Text>
            <Text style={styles.buttonText}>
              {selectedClassToBook?.name || 'Choose a class to book'}
            </Text>
            {selectedClassToBook && (
              <Text style={styles.buttonDescription}>
                {formatClassTime(selectedClassToBook)}
              </Text>
            )}
          </View>
          <Text style={styles.arrow}>▼</Text>
        </View>
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsOpen(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Available Classes</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setIsOpen(false)}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={availableClasses}
              keyExtractor={(item) => item.id}
              renderItem={renderClassItem}
              style={styles.list}
              showsVerticalScrollIndicator={false}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
  loadingText: {
    marginLeft: 8,
    color: '#cccccc',
    fontSize: 14,
  },
  noClassesText: {
    color: '#cccccc',
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 20,
  },
  dropdownButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(233, 99, 21, 0.3)',
    padding: 15,
    minHeight: 50,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  buttonTextContainer: {
    flex: 1,
  },
  buttonLabel: {
    fontSize: 12,
    color: '#cccccc',
    marginBottom: 2,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  buttonDescription: {
    fontSize: 12,
    color: '#cccccc',
    marginTop: 2,
  },
  arrow: {
    fontSize: 12,
    color: '#e96315',
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    borderRadius: 20,
    borderWidth: 3,
    borderColor: 'rgba(233, 99, 21, 0.8)',
    maxHeight: '70%',
    width: '100%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(233, 99, 21, 0.3)',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(233, 99, 21, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: '#e96315',
    fontWeight: 'bold',
  },
  list: {
    maxHeight: 300,
  },
  dropdownItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(233, 99, 21, 0.1)',
  },
  selectedItem: {
    backgroundColor: 'rgba(233, 99, 21, 0.2)',
  },
  itemText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  selectedItemText: {
    color: '#e96315',
  },
  itemTime: {
    fontSize: 14,
    color: '#e96315',
    marginTop: 4,
    fontWeight: '600',
  },
  selectedItemTime: {
    color: '#ffffff',
  },
  itemInstructor: {
    fontSize: 12,
    color: '#cccccc',
    marginTop: 2,
  },
  selectedItemInstructor: {
    color: '#e96315',
  },
  itemCapacity: {
    fontSize: 12,
    color: '#cccccc',
    marginTop: 2,
  },
  selectedItemCapacity: {
    color: '#e96315',
  },
});

export default ClassDropdown;
