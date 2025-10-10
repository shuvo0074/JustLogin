import React, { useEffect, useState } from 'react';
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
  Alert,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../contexts/LanguageContext';
import { useBusinessClasses } from '../hooks/useBusinessClasses';
import { useSelector, useDispatch } from 'react-redux';
import { selectSelectedClassToBook, bookClass, createClass, fetchClasses, fetchTrainers } from '../store/slices/businessesSlice';
import { selectSelectedBusiness } from '../store/slices/businessesSlice';
import { setUser } from '../store/slices/authSlice';
import { authService } from '../services/authService';
import type { AppDispatch } from '../store';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { PageTitle } from '../components/PageTitle';
import BusinessDropdown from '../components/BusinessDropdown';
import ClassDropdown from '../components/ClassDropdown';

export const HomeScreen: React.FC = () => {
  const { user, isLoading } = useAuth();
  const { t } = useLanguage();
  const dispatch = useDispatch<AppDispatch>();
  const { availableClasses, classesLoading, classesError } = useBusinessClasses();
  const selectedClassToBook = useSelector(selectSelectedClassToBook);
  const selectedBusiness = useSelector(selectSelectedBusiness);

  // Debug: Log classes data
  // console.log('Available classes:', availableClasses);
  // console.log('Classes loading:', classesLoading);
  // console.log('Classes error:', classesError);
  // console.log('Selected class to book:', selectedClassToBook);

  // State for popup and animation
  const [isPopupVisible, setIsPopupVisible] = useState(false);
  const [animationValue] = useState(new Animated.Value(0));
  const [notes, setNotes] = useState('');
  const [isClassesExpanded, setIsClassesExpanded] = useState(false);

  // State for create class form (for trainers)
  const [className, setClassName] = useState('');
  const [classSchedule, setClassSchedule] = useState('');
  const [classDuration, setClassDuration] = useState('');
  const [classCapacity, setClassCapacity] = useState('');
  const [classPrice, setClassPrice] = useState('');
  const [classDescription, setClassDescription] = useState('');

  // Custom date-time picker state
  const [showDateTimePicker, setShowDateTimePicker] = useState(false);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedDay, setSelectedDay] = useState(new Date().getDate());
  const [selectedHour, setSelectedHour] = useState(9);
  const [selectedMinute, setSelectedMinute] = useState(0);

  useEffect(() => {
    console.log(user, "-=-==--=user");

  }, [user])

  // Fetch trainers when component mounts if user is owner
  useEffect(() => {
    if (user?.role === 'owner' && selectedBusiness) {
      console.log('Fetching trainers for owner, business:', selectedBusiness.id);
      dispatch(fetchTrainers(selectedBusiness.id));
    }
  }, [user, selectedBusiness, dispatch]);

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
        // Clear all form fields when closing
        setNotes('');
        setClassName('');
        setClassSchedule('');
        setClassDuration('');
        setClassCapacity('');
        setClassPrice('');
        setClassDescription('');
        const now = new Date();
        setSelectedYear(now.getFullYear());
        setSelectedMonth(now.getMonth());
        setSelectedDay(now.getDate());
        setSelectedHour(9);
        setSelectedMinute(0);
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

  // Generate years (current year + next 5 years)
  const years = Array.from({ length: 6 }, (_, i) => new Date().getFullYear() + i);

  // Month names
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Get days in month
  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  // Generate days for selected month
  const days = Array.from({ length: getDaysInMonth(selectedYear, selectedMonth) }, (_, i) => i + 1);

  // Generate hours (0-23)
  const hours = Array.from({ length: 24 }, (_, i) => i);

  // Generate minutes (0, 15, 30, 45)
  const minutes = [0, 15, 30, 45];

  // Open custom date-time picker
  const openDateTimePicker = () => {
    // Close the create class modal first
    setIsPopupVisible(false);
    // Then open the date-time picker modal
    setTimeout(() => {
      setShowDateTimePicker(true);
    }, 300); // Wait for close animation
  };

  // Confirm date-time selection
  const confirmDateTime = () => {
    // Create Date object and convert to ISO string
    const date = new Date(selectedYear, selectedMonth, selectedDay, selectedHour, selectedMinute, 0);
    const isoString = date.toISOString();
    setClassSchedule(isoString);
    setShowDateTimePicker(false);
    // Reopen the create class modal
    setTimeout(() => {
      setIsPopupVisible(true);
    }, 300); // Wait for close animation
  };

  // Cancel date-time picker
  const cancelDateTimePicker = () => {
    setShowDateTimePicker(false);
    // Reopen the create class modal
    setTimeout(() => {
      setIsPopupVisible(true);
    }, 300);
  };

  // Format date for display
  const formatDateTimeDisplay = (isoString: string) => {
    if (!isoString) return 'Select Date & Time';

    try {
      const date = new Date(isoString);
      const dateStr = date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
      const timeStr = date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
      return `${dateStr} at ${timeStr}`;
    } catch (error) {
      return 'Select Date & Time';
    }
  };

  const handleFormSubmit = async () => {
    // Check if user is a trainer - create class form
    if (user?.role === 'trainer') {
      return handleCreateClass();
    }

    // Member booking form
    if (!selectedClassToBook || !selectedBusiness) {
      Alert.alert('Error', 'Please select a class and business first.');
      return;
    }

    if (!notes.trim()) {
      Alert.alert('Error', t.notesRequired);
      return;
    }

    try {
      // Dispatch the bookClass action
      const result = await dispatch(bookClass({
        businessId: selectedBusiness.id,
        classId: selectedClassToBook.id,
        notes: notes.trim()
      }));

      if (bookClass.fulfilled.match(result)) {
        // Booking successful - close popup and refresh user profile
        togglePopup();

        // Fetch updated user profile
        try {
          const updatedUser = await authService.fetchUserProfilePublic();
          if (updatedUser) {
            console.log('User profile updated after booking:', updatedUser);
            // Dispatch the updated user to the auth store
            dispatch(setUser(updatedUser));
          }
        } catch (profileError) {
          console.error('Failed to fetch updated user profile:', profileError);
        }

        Alert.alert('Success', `Successfully booked ${selectedClassToBook.name}!`);
      } else {
        // Booking failed - show error
        const errorMessage = result.error?.message || 'Failed to book class. Please try again.';
        Alert.alert('Booking Failed', errorMessage);
      }
    } catch (error) {
      console.error('Booking error:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    }
  };

  const handleCreateClass = async () => {
    if (!selectedBusiness) {
      Alert.alert('Error', 'Please select a business first.');
      return;
    }

    // Validate form fields
    if (!className.trim()) {
      Alert.alert('Error', 'Please enter a class name.');
      return;
    }

    if (!classSchedule.trim()) {
      Alert.alert('Error', 'Please enter a schedule date and time (ISO format: YYYY-MM-DDTHH:mm:ssZ).');
      return;
    }

    if (!classDuration.trim() || isNaN(Number(classDuration)) || Number(classDuration) <= 0) {
      Alert.alert('Error', 'Please enter a valid duration in minutes.');
      return;
    }

    if (!classCapacity.trim() || isNaN(Number(classCapacity)) || Number(classCapacity) <= 0) {
      Alert.alert('Error', 'Please enter a valid capacity.');
      return;
    }

    if (!classPrice.trim() || isNaN(Number(classPrice)) || Number(classPrice) < 0) {
      Alert.alert('Error', 'Please enter a valid price.');
      return;
    }

    if (!classDescription.trim()) {
      Alert.alert('Error', 'Please enter a class description.');
      return;
    }

    try {
      // Dispatch the createClass action with trainer's own ID
      const result = await dispatch(createClass({
        businessId: selectedBusiness.id,
        classData: {
          name: className.trim(),
          schedule: classSchedule.trim(),
          duration: Number(classDuration),
          capacity: Number(classCapacity),
          price: Number(classPrice),
          description: classDescription.trim(),
          trainer_ids: [Number(user?.id)], // Send trainer's own ID
        }
      }));

      if (createClass.fulfilled.match(result)) {
        // Class creation successful - close popup and refresh classes
        togglePopup();

        // Refresh classes list
        await dispatch(fetchClasses(selectedBusiness.id));

        Alert.alert('Success', `Successfully created class: ${className}!`);
      } else {
        // Class creation failed - show error
        const errorMessage = result.error?.message || 'Failed to create class. Please try again.';
        Alert.alert('Creation Failed', errorMessage);
      }
    } catch (error) {
      console.error('Create class error:', error);
      Alert.alert('Error', 'An unexpected error occurred. Please try again.');
    }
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
    recentAchievements: [
      'Completed 5K run',
      'New bench press PR',
      '30-day streak!',
    ],
  };

  // Format schedule date for display
  const formatSchedule = (schedule: string) => {
    try {
      const date = new Date(schedule);
      const now = new Date();
      const diffTime = date.getTime() - now.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 0) {
        return t.today || 'Today';
      } else if (diffDays === 1) {
        return t.tomorrow;
      } else if (diffDays === -1) {
        return t.yesterday || 'Yesterday';
      } else {
        return date.toLocaleDateString();
      }
    } catch (error) {
      console.error('Error formatting schedule:', error);
      return schedule;
    }
  };

  // Format schedule time for display
  const formatScheduleTime = (schedule: string) => {
    try {
      const date = new Date(schedule);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (error) {
      console.error('Error formatting schedule time:', error);
      return schedule;
    }
  };

  // Check if user is a trainer or owner
  const isTrainerOrOwner = user?.role === 'trainer' || user?.role === 'owner' || user?.role === 'business_admin';

  // Filter classes for trainers/owners to show only their classes
  const myClasses = isTrainerOrOwner
    ? availableClasses.filter(cls =>
      cls.trainers?.some(tr => tr.id === parseInt(user?.id || '0'))
    )
    : [];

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

        {/* My Classes (for trainers/owners) or My Bookings (for members) */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {isTrainerOrOwner ? 'My Classes' : t.upcomingClasses}
            </Text>
            {/* Show plus button for trainers to create classes, or for members to book classes */}
            {(user?.role === 'trainer' || !isTrainerOrOwner) && (
              <TouchableOpacity
                style={styles.plusButton}
                onPress={togglePopup}
                testID="plus-button"
              >
                <Text style={styles.plusButtonText}>+</Text>
              </TouchableOpacity>
            )}
          </View>
          {isTrainerOrOwner ? (
            // Show classes where user is a trainer
            myClasses.length > 0 ? (
              <>
                {(isClassesExpanded ? myClasses : myClasses.slice(0, 3)).map((cls) => (
                  <View key={cls.id} style={styles.classItem}>
                    <View style={styles.classInfo}>
                      <Text style={styles.className}>{cls.name}</Text>
                      <Text style={styles.classDay}>
                        {cls.schedule ? formatSchedule(cls.schedule) : formatSchedule(cls.date)}
                      </Text>
                    </View>
                    <Text style={styles.classTime}>
                      {cls.schedule ? formatScheduleTime(cls.schedule) : formatScheduleTime(cls.startTime)}
                    </Text>
                  </View>
                ))}
                {myClasses.length > 3 && (
                  <TouchableOpacity
                    style={styles.seeMoreButton}
                    onPress={() => setIsClassesExpanded(!isClassesExpanded)}
                  >
                    <Text style={styles.seeMoreButtonText}>
                      {isClassesExpanded ? 'See Less' : `See More (${myClasses.length - 3} more)`}
                    </Text>
                  </TouchableOpacity>
                )}
              </>
            ) : (
              <View style={styles.emptyStateContainer}>
                <Text style={styles.emptyStateTitle}>No Classes Assigned</Text>
                <Text style={styles.emptyStateDescription}>
                  You are not currently assigned to any classes.
                </Text>
              </View>
            )
          ) : (
            // Show booked classes for members
            user?.booked_classes && user.booked_classes.length > 0 ? (
              <>
                {(isClassesExpanded ? user.booked_classes : user.booked_classes.slice(0, 3)).map((bookedClass) => (
                  <View key={bookedClass.id} style={styles.classItem}>
                    <View style={styles.classInfo}>
                      <Text style={styles.className}>{bookedClass.name}</Text>
                      <Text style={styles.classDay}>{formatSchedule(bookedClass.schedule)}</Text>
                    </View>
                    <Text style={styles.classTime}>{formatScheduleTime(bookedClass.schedule)}</Text>
                  </View>
                ))}
                {user.booked_classes.length > 3 && (
                  <TouchableOpacity
                    style={styles.seeMoreButton}
                    onPress={() => setIsClassesExpanded(!isClassesExpanded)}
                  >
                    <Text style={styles.seeMoreButtonText}>
                      {isClassesExpanded ? 'See Less' : `See More (${user.booked_classes.length - 3} more)`}
                    </Text>
                  </TouchableOpacity>
                )}
              </>
            ) : (
              <View style={styles.emptyStateContainer}>
                <Text style={styles.emptyStateTitle}>{t.noBookedClasses}</Text>
                <Text style={styles.emptyStateDescription}>{t.noBookedClassesDescription}</Text>
              </View>
            )
          )}
        </View>

        {/* Recent Achievements */}
        {/* <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t.recentAchievements}</Text>
          {gymData.recentAchievements.map((achievement, index) => (
            <View key={index} style={styles.achievementItem}>
              <Text style={styles.achievementText}>🏆 {achievement}</Text>
            </View>
          ))}
        </View> */}
      </ScrollView>

      {/* Animated Popup Modal */}
      <Modal
        visible={isPopupVisible}
        transparent={true}
        animationType="none"
        onRequestClose={togglePopup}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoidingView}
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
                <Text style={styles.popupTitle}>
                  {user?.role === 'trainer' ? 'Create New Class' : 'Book New Class'}
                </Text>
                <TouchableOpacity onPress={togglePopup} style={styles.closeButton}>
                  <Text style={styles.closeButtonText}>×</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                style={styles.formContainer}
                keyboardShouldPersistTaps="handled"
                showsVerticalScrollIndicator={false}
              >
                {user?.role === 'trainer' ? (
                  // Create class form for trainers
                  <>
                    <TextInput
                      style={styles.input}
                      placeholder="Class Name"
                      placeholderTextColor="#cccccc"
                      value={className}
                      onChangeText={setClassName}
                    />

                    {/* Date Time Picker Button */}
                    <TouchableOpacity
                      style={styles.input}
                      onPress={openDateTimePicker}
                    >
                      <Text style={[
                        styles.dateTimeText,
                        !classSchedule && styles.dateTimePlaceholder
                      ]}>
                        {formatDateTimeDisplay(classSchedule)}
                      </Text>
                    </TouchableOpacity>

                    <TextInput
                      style={styles.input}
                      placeholder="Duration (minutes)"
                      placeholderTextColor="#cccccc"
                      value={classDuration}
                      onChangeText={setClassDuration}
                      keyboardType="numeric"
                    />

                    <TextInput
                      style={styles.input}
                      placeholder="Capacity"
                      placeholderTextColor="#cccccc"
                      value={classCapacity}
                      onChangeText={setClassCapacity}
                      keyboardType="numeric"
                    />

                    <TextInput
                      style={styles.input}
                      placeholder="Price"
                      placeholderTextColor="#cccccc"
                      value={classPrice}
                      onChangeText={setClassPrice}
                      keyboardType="decimal-pad"
                    />

                    <TextInput
                      style={styles.notesInput}
                      placeholder="Description"
                      placeholderTextColor="#cccccc"
                      value={classDescription}
                      onChangeText={setClassDescription}
                      multiline
                      numberOfLines={3}
                      textAlignVertical="top"
                    />

                    <TouchableOpacity
                      style={[
                        styles.submitButton,
                        (!className.trim() || !classSchedule.trim() || !classDuration.trim() ||
                          !classCapacity.trim() || !classPrice.trim() || !classDescription.trim()) &&
                        styles.submitButtonDisabled
                      ]}
                      onPress={handleFormSubmit}
                      disabled={!className.trim() || !classSchedule.trim() || !classDuration.trim() ||
                        !classCapacity.trim() || !classPrice.trim() || !classDescription.trim()}
                    >
                      <Text style={[
                        styles.submitButtonText,
                        (!className.trim() || !classSchedule.trim() || !classDuration.trim() ||
                          !classCapacity.trim() || !classPrice.trim() || !classDescription.trim()) &&
                        styles.submitButtonTextDisabled
                      ]}>
                        Create Class
                      </Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  // Book class form for members
                  <>
                    <ClassDropdown style={styles.classDropdown} />

                    <TextInput
                      style={styles.notesInput}
                      placeholder={t.notesPlaceholder}
                      placeholderTextColor="#cccccc"
                      value={notes}
                      onChangeText={setNotes}
                      multiline
                      numberOfLines={3}
                      textAlignVertical="top"
                    />

                    <TouchableOpacity
                      style={[
                        styles.submitButton,
                        (!selectedClassToBook || !notes.trim()) && styles.submitButtonDisabled
                      ]}
                      onPress={handleFormSubmit}
                      disabled={!selectedClassToBook || !notes.trim()}
                    >
                      <Text style={[
                        styles.submitButtonText,
                        (!selectedClassToBook || !notes.trim()) && styles.submitButtonTextDisabled
                      ]}>
                        {!selectedClassToBook ? 'Select a Class First' :
                          !notes.trim() ? 'Add Notes to Book' :
                            'Book ' + selectedClassToBook.name}
                      </Text>
                    </TouchableOpacity>
                  </>
                )}
              </ScrollView>
            </Animated.View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Separate Date-Time Picker Modal */}
      <Modal
        visible={showDateTimePicker}
        transparent={true}
        animationType="slide"
        onRequestClose={cancelDateTimePicker}
      >
        <View style={styles.dateTimeModalOverlay}>
          <View style={styles.dateTimePickerContainer}>
            <View style={styles.dateTimePickerHeader}>
              <Text style={styles.dateTimePickerTitle}>Select Date & Time</Text>
              <TouchableOpacity onPress={cancelDateTimePicker}>
                <Text style={styles.dateTimeCloseText}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.dateTimePickerBody}>
              {/* Date Section */}
              <Text style={styles.sectionLabel}>Date</Text>
              <View style={styles.pickerRow}>
                {/* Month Picker */}
                <View style={styles.pickerColumn}>
                  <Text style={styles.pickerLabel}>Month</Text>
                  <ScrollView style={styles.pickerScrollView} showsVerticalScrollIndicator={false}>
                    {months.map((month, index) => (
                      <TouchableOpacity
                        key={index}
                        style={[
                          styles.pickerItem,
                          selectedMonth === index && styles.pickerItemSelected
                        ]}
                        onPress={() => setSelectedMonth(index)}
                      >
                        <Text style={[
                          styles.pickerItemText,
                          selectedMonth === index && styles.pickerItemTextSelected
                        ]}>
                          {month}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                {/* Day Picker */}
                <View style={styles.pickerColumn}>
                  <Text style={styles.pickerLabel}>Day</Text>
                  <ScrollView style={styles.pickerScrollView} showsVerticalScrollIndicator={false}>
                    {days.map((day) => (
                      <TouchableOpacity
                        key={day}
                        style={[
                          styles.pickerItem,
                          selectedDay === day && styles.pickerItemSelected
                        ]}
                        onPress={() => setSelectedDay(day)}
                      >
                        <Text style={[
                          styles.pickerItemText,
                          selectedDay === day && styles.pickerItemTextSelected
                        ]}>
                          {day}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                {/* Year Picker */}
                <View style={styles.pickerColumn}>
                  <Text style={styles.pickerLabel}>Year</Text>
                  <ScrollView style={styles.pickerScrollView} showsVerticalScrollIndicator={false}>
                    {years.map((year) => (
                      <TouchableOpacity
                        key={year}
                        style={[
                          styles.pickerItem,
                          selectedYear === year && styles.pickerItemSelected
                        ]}
                        onPress={() => setSelectedYear(year)}
                      >
                        <Text style={[
                          styles.pickerItemText,
                          selectedYear === year && styles.pickerItemTextSelected
                        ]}>
                          {year}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </View>

              {/* Time Section */}
              <Text style={[styles.sectionLabel, { marginTop: 20 }]}>Time</Text>
              <View style={styles.pickerRow}>
                {/* Hour Picker */}
                <View style={styles.pickerColumn}>
                  <Text style={styles.pickerLabel}>Hour</Text>
                  <ScrollView style={styles.pickerScrollView} showsVerticalScrollIndicator={false}>
                    {hours.map((hour) => (
                      <TouchableOpacity
                        key={hour}
                        style={[
                          styles.pickerItem,
                          selectedHour === hour && styles.pickerItemSelected
                        ]}
                        onPress={() => setSelectedHour(hour)}
                      >
                        <Text style={[
                          styles.pickerItemText,
                          selectedHour === hour && styles.pickerItemTextSelected
                        ]}>
                          {hour.toString().padStart(2, '0')}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                {/* Minute Picker */}
                <View style={styles.pickerColumn}>
                  <Text style={styles.pickerLabel}>Minute</Text>
                  <ScrollView style={styles.pickerScrollView} showsVerticalScrollIndicator={false}>
                    {minutes.map((minute) => (
                      <TouchableOpacity
                        key={minute}
                        style={[
                          styles.pickerItem,
                          selectedMinute === minute && styles.pickerItemSelected
                        ]}
                        onPress={() => setSelectedMinute(minute)}
                      >
                        <Text style={[
                          styles.pickerItemText,
                          selectedMinute === minute && styles.pickerItemTextSelected
                        ]}>
                          {minute.toString().padStart(2, '0')}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              </View>
            </View>

            <View style={styles.pickerButtonsRow}>
              <TouchableOpacity style={styles.cancelButton} onPress={cancelDateTimePicker}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmButton} onPress={confirmDateTime}>
                <Text style={styles.confirmButtonText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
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
  keyboardAvoidingView: {
    flex: 1,
  },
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
    maxHeight: '85%',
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
    flexGrow: 1,
  },
  classDropdown: {
    marginBottom: 20,
  },
  notesInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    fontSize: 16,
    color: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(233, 99, 21, 0.3)',
    minHeight: 80,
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
  dateTimeText: {
    fontSize: 16,
    color: '#ffffff',
  },
  dateTimePlaceholder: {
    color: '#cccccc',
  },
  // Custom Date-Time Picker Modal Styles
  dateTimeModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dateTimePickerContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
    borderRadius: 20,
    borderWidth: 3,
    borderColor: 'rgba(233, 99, 21, 0.8)',
    width: '100%',
    maxWidth: 400,
    padding: 20,
  },
  dateTimePickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(233, 99, 21, 0.3)',
  },
  dateTimePickerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  dateTimeCloseText: {
    fontSize: 28,
    color: '#e96315',
    fontWeight: 'bold',
  },
  dateTimePickerBody: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#e96315',
    marginBottom: 10,
  },
  pickerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  pickerColumn: {
    flex: 1,
  },
  pickerLabel: {
    fontSize: 12,
    color: '#cccccc',
    marginBottom: 5,
    textAlign: 'center',
  },
  pickerScrollView: {
    height: 150,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(233, 99, 21, 0.3)',
  },
  pickerItem: {
    padding: 12,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  pickerItemSelected: {
    backgroundColor: 'rgba(233, 99, 21, 0.3)',
  },
  pickerItemText: {
    fontSize: 16,
    color: '#ffffff',
  },
  pickerItemTextSelected: {
    color: '#e96315',
    fontWeight: 'bold',
  },
  pickerButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 10,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(233, 99, 21, 0.5)',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#cccccc',
  },
  confirmButton: {
    flex: 1,
    backgroundColor: 'rgba(233, 99, 21, 0.8)',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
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
  submitButtonDisabled: {
    backgroundColor: 'rgba(233, 99, 21, 0.3)',
    opacity: 0.6,
  },
  submitButtonTextDisabled: {
    color: '#cccccc',
  },
  emptyStateContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  emptyStateDescription: {
    fontSize: 14,
    color: '#cccccc',
    textAlign: 'center',
    lineHeight: 20,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
  seeMoreButton: {
    marginTop: 15,
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: 'rgba(233, 99, 21, 0.2)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(233, 99, 21, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  seeMoreButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#e96315',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
  },
}); 