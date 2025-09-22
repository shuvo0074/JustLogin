import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Image,
  ImageBackground,
  ScrollView,
  Text,
  Dimensions,
  TouchableOpacity,
  Animated,
  TextInput,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../contexts/LanguageContext';
import { useBusinessClasses } from '../hooks/useBusinessClasses';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { PageTitle } from '../components/PageTitle';
import BusinessDropdown from '../components/BusinessDropdown';

export const HomeScreen: React.FC = () => {
  const { user, isLoading } = useAuth();
  const { t } = useLanguage();
  const { availableClasses, classesLoading, classesError } = useBusinessClasses();
  
  // Debug: Log classes data
  // console.log('Available classes:', availableClasses);
  // console.log('Classes loading:', classesLoading);
  // console.log('Classes error:', classesError);
  
  // State for popup and animation
  const [isPopupVisible, setIsPopupVisible] = useState(false);
  const [animationValue] = useState(new Animated.Value(0));
  const [formData, setFormData] = useState({
    className: '',
    instructor: '',
    date: '',
    time: '',
  });

  if (isLoading) {
    return <LoadingSpinner message={t.loading} />;
  }

  const togglePopup = () => {
    if (isPopupVisible) {
      // Close animation
      Animated.timing(animationValue, {
        toValue: 0,
        duration: 300,
        useNativeDriver: false,
      }).start(() => {
        setIsPopupVisible(false);
      });
    } else {
      // Open animation
      setIsPopupVisible(true);
      Animated.timing(animationValue, {
        toValue: 1,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  };

  const handleFormSubmit = () => {
    // Handle form submission here
    // console.log('Form submitted:', formData);
    togglePopup();
    // Reset form
    setFormData({
      className: '',
      instructor: '',
      date: '',
      time: '',
    });
  };

  // Sample gym data
  const gymData = {
    workoutsThisWeek: 4,
    totalWorkouts: 127,
    membershipDaysLeft: 23,
    currentStreak: 3,
    nextClass: {
      name: 'HIIT Training',
      time: '18:30',
      instructor: 'Sarah M.',
    },
    upcomingClasses: [
      { name: 'Yoga Flow', time: '19:00', day: t.tomorrow },
      { name: 'Strength Training', time: '07:00', day: t.wednesday },
      { name: 'Cardio Blast', time: '17:30', day: t.friday },
    ],
    recentAchievements: [
      'Completed 5K run',
      'New bench press PR',
      '30-day streak!',
    ],
  };

  return (
    <SafeAreaView style={styles.container} testID="screen-Home">
      <ImageBackground
        source={{ uri: 'https://nsfgym.de/wp-content/uploads/2021/03/s2.jpg' }}
        style={styles.coverImage}
        resizeMode="cover"
      >
        <View style={styles.overlay}>
          <PageTitle title={t.welcomeBack.replace('{name}', user?.name || 'Member')} style={styles.titleOverlay} />
          {/* Business Selection Dropdown */}
          <BusinessDropdown style={styles.businessDropdown} />
        </View>
      </ImageBackground>
      
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>

        {/* My Bookings */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t.upcomingClasses}</Text>
            <TouchableOpacity 
              style={styles.plusButton} 
              onPress={togglePopup}
              testID="plus-button"
            >
              <Text style={styles.plusButtonText}>+</Text>
            </TouchableOpacity>
          </View>
          {gymData.upcomingClasses.map((classItem, index) => (
            <View key={index} style={styles.classItem}>
              <View style={styles.classInfo}>
                <Text style={styles.className}>{classItem.name}</Text>
                <Text style={styles.classDay}>{classItem.day}</Text>
              </View>
              <Text style={styles.classTime}>{classItem.time}</Text>
            </View>
          ))}
        </View>

        {/* Recent Achievements */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.recentAchievements}</Text>
          {gymData.recentAchievements.map((achievement, index) => (
            <View key={index} style={styles.achievementItem}>
              <Text style={styles.achievementText}>🏆 {achievement}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Animated Popup Modal */}
      <Modal
        visible={isPopupVisible}
        transparent={true}
        animationType="none"
        onRequestClose={togglePopup}
      >
        <View style={styles.modalOverlay}>
          <Animated.View 
            style={[
              styles.popupContainer,
              {
                transform: [
                  {
                    scale: animationValue.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.3, 1],
                    }),
                  },
                  {
                    translateY: animationValue.interpolate({
                      inputRange: [0, 1],
                      outputRange: [100, 0],
                    }),
                  },
                ],
                opacity: animationValue,
              },
            ]}
          >
            <View style={styles.popupHeader}>
              <Text style={styles.popupTitle}>Book New Class</Text>
              <TouchableOpacity onPress={togglePopup} style={styles.closeButton}>
                <Text style={styles.closeButtonText}>×</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.formContainer}>
              <TextInput
                style={styles.input}
                placeholder="Class Name"
                placeholderTextColor="#cccccc"
                value={formData.className}
                onChangeText={(text) => setFormData({...formData, className: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Instructor"
                placeholderTextColor="#cccccc"
                value={formData.instructor}
                onChangeText={(text) => setFormData({...formData, instructor: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Date (YYYY-MM-DD)"
                placeholderTextColor="#cccccc"
                value={formData.date}
                onChangeText={(text) => setFormData({...formData, date: text})}
              />
              
              <TextInput
                style={styles.input}
                placeholder="Time (HH:MM)"
                placeholderTextColor="#cccccc"
                value={formData.time}
                onChangeText={(text) => setFormData({...formData, time: text})}
              />
              
              <TouchableOpacity 
                style={styles.submitButton} 
                onPress={handleFormSubmit}
              >
                <Text style={styles.submitButtonText}>Book Class</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#3c3c3c',
  },
  coverImage: {
    width: '100%',
    height: 200,
  },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  titleOverlay: {
    color: '#e96315',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
    marginTop: 30,
    marginBottom: 0
  },
  businessDropdown: {
    marginTop: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 8,
    padding: 10,
    width: Dimensions.get('screen').width - 40,
    alignSelf: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 30,
    padding: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(233, 99, 21, 0.6)',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    overflow: 'hidden',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
    flex: 1,
  },
  plusButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 3,
    borderColor: 'rgba(233, 99, 21, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
    paddingBottom: 3
  },
  plusButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e96315',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: 'rgba(233, 99, 21, 0.2)',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    width: '48%',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(233, 99, 21, 0.4)',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e96315',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#ffffff',
    textAlign: 'center',
    marginTop: 5,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  nextClassCard: {
    backgroundColor: 'rgba(233, 99, 21, 0.2)',
    padding: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(233, 99, 21, 0.4)',
  },
  className: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 5,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  classTime: {
    fontSize: 16,
    color: '#e96315',
    fontWeight: 'bold',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  classInstructor: {
    fontSize: 14,
    color: '#ffffff',
    marginTop: 5,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  classItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 15,
    backgroundColor: 'rgba(233, 99, 21, 0.1)',
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(233, 99, 21, 0.3)',
  },
  classInfo: {
    flex: 1,
  },
  classDay: {
    fontSize: 12,
    color: '#cccccc',
    marginTop: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  achievementItem: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    backgroundColor: 'rgba(233, 99, 21, 0.1)',
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(233, 99, 21, 0.3)',
  },
  achievementText: {
    fontSize: 14,
    color: '#ffffff',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  // Modal and Popup Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  popupContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    borderRadius: 20,
    borderWidth: 3,
    borderColor: 'rgba(233, 99, 21, 0.8)',
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 20,
  },
  popupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(233, 99, 21, 0.3)',
  },
  popupTitle: {
    fontSize: 20,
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
    fontSize: 20,
    color: '#e96315',
    fontWeight: 'bold',
  },
  formContainer: {
    padding: 20,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    fontSize: 16,
    color: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(233, 99, 21, 0.3)',
  },
  submitButton: {
    backgroundColor: 'rgba(233, 99, 21, 0.8)',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#e96315',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
}); 