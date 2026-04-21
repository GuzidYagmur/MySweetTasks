import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  TextInput,
  Image,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../context/TaskContext';

const THEME_OPTIONS = [
  { key: 'pink', color: '#E91E8C' },
  { key: 'teal', color: '#4DD0E1' },
  { key: 'dark', color: '#1A1A2E' },
];

const CATEGORY_COLORS = ['#9B1D5A', '#4DD0E1', '#E91E8C', '#FF9800', '#4CAF50', '#9B59B6', '#2196F3'];

function CategoryBar({ name, percent, colorIndex }) {
  const { colors } = useTheme();
  const barColor = CATEGORY_COLORS[colorIndex % CATEGORY_COLORS.length];
  return (
    <View style={styles.categoryRow}>
      <View style={[styles.categoryIcon, { backgroundColor: barColor + '20' }]}>
        <Ionicons name="folder-outline" size={18} color={barColor} />
      </View>
      <View style={styles.categoryContent}>
        <View style={styles.categoryTopRow}>
          <Text style={[styles.categoryName, { color: colors.textDark }]}>{name}</Text>
          <Text style={[styles.categoryPercent, { color: colors.textMedium }]}>{percent}%</Text>
        </View>
        <View style={[styles.barBg, { backgroundColor: colors.inputBackground }]}>
          <LinearGradient
            colors={[colors.gradientStart, colors.gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.barFill, { width: `${percent}%` }]}
          />
        </View>
      </View>
    </View>
  );
}

export default function ProfileScreen() {
  const { colors, themeKey, setTheme } = useTheme();
  const { tasks, streak } = useTasks();

  const [name, setName] = useState('Sarah');
  const [photo, setPhoto] = useState(null);
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState('');

  useEffect(() => {
    AsyncStorage.multiGet(['profile_name', 'profile_photo']).then(pairs => {
      if (pairs[0][1]) setName(pairs[0][1]);
      if (pairs[1][1]) setPhoto(pairs[1][1]);
    });
  }, []);

  const saveName = async () => {
    const trimmed = tempName.trim();
    if (!trimmed) return;
    setName(trimmed);
    await AsyncStorage.setItem('profile_name', trimmed);
    setEditingName(false);
  };

  const pickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow access to your photo library.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      const uri = result.assets[0].uri;
      setPhoto(uri);
      await AsyncStorage.setItem('profile_photo', uri);
    }
  };

  const categories = useMemo(() => {
    const catMap = {};
    tasks.forEach(t => {
      if (t.category) catMap[t.category] = (catMap[t.category] || 0) + 1;
    });
    const total = Object.values(catMap).reduce((sum, c) => sum + c, 0);
    if (total === 0) return [];
    return Object.entries(catMap).map(([catName, count]) => ({
      name: catName,
      percent: Math.round((count / total) * 100),
    }));
  }, [tasks]);


  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <StatusBar
        barStyle={themeKey === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />

      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.primary }]}>My Sweet Tasks</Text>
        <TouchableOpacity>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Ionicons name="person" size={18} color={colors.white} />
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Profile Photo */}
        <TouchableOpacity onPress={pickPhoto} activeOpacity={0.8}>
          <View style={styles.profilePhotoContainer}>
            <View style={[styles.profilePhoto, { backgroundColor: colors.cardPink }]}>
              {photo ? (
                <Image source={{ uri: photo }} style={styles.photoImage} />
              ) : (
                <Ionicons name="person" size={60} color={colors.primaryLight} />
              )}
            </View>
            <View style={[styles.editPhotoBtn, { backgroundColor: colors.accentTeal }]}>
              <Ionicons name="camera" size={14} color={colors.white} />
            </View>
          </View>
        </TouchableOpacity>

        <Text style={[styles.powerUserLabel, { color: colors.primary }]}>POWER USER</Text>

        {/* Editable Name */}
        <TouchableOpacity
          onPress={() => { setTempName(name); setEditingName(true); }}
          activeOpacity={0.7}
          style={styles.nameRow}
        >
          <Text style={[styles.profileName, { color: colors.textDark }]}>{name}</Text>
          <Ionicons name="pencil" size={16} color={colors.textLight} style={styles.pencilIcon} />
        </TouchableOpacity>

        <Text style={[styles.profileBio, { color: colors.textLight }]}>
          Orchestrating sweetness one task at a time. Productivity enthusiast.
        </Text>

        {/* Weekly Velocity */}
        <LinearGradient
          colors={[colors.gradientStart, colors.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.velocityCard}
        >
          <Text style={styles.velocityTitle}>Weekly{'\n'}Velocity</Text>
          <Text style={styles.velocitySubtext}>You're doing amazing, sweetie!</Text>
          <View style={styles.velocityRow}>
            <Text style={styles.velocityNumber}>{tasks.filter(t => t.completed).length}</Text>
            <Text style={styles.velocityUnit}> tasks done</Text>
          </View>
        </LinearGradient>

        {/* Streak (full width) */}
        <View style={[styles.streakCard, { backgroundColor: colors.cardBackground }]}>
          <Ionicons name="flame" size={26} color={colors.primary} />
          <Text style={[styles.streakLabel, { color: colors.textLight }]}>STREAK</Text>
          <Text style={[styles.streakValue, { color: colors.textDark }]}>{streak} Days</Text>
        </View>

        {/* Category Mastery */}
        <View style={[styles.masteryCard, { backgroundColor: colors.cardBackground }]}>
          <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Category Mastery</Text>
          <Text style={[styles.masterySubtext, { color: colors.textLight }]}>Where you spend your energy</Text>
          {categories.length === 0 ? (
            <Text style={[styles.noCategoriesText, { color: colors.textLight }]}>
              Add tasks with categories to see your mastery!
            </Text>
          ) : (
            categories.map((cat, i) => (
              <CategoryBar key={cat.name} name={cat.name} percent={cat.percent} colorIndex={i} />
            ))
          )}
        </View>

        {/* Preferences */}
        <Text style={[styles.prefTitle, { color: colors.textDark }]}>Preferences</Text>
        <View style={[styles.prefCard, { backgroundColor: colors.cardBackground }]}>
          <View style={styles.prefRow}>
            <View style={styles.prefLeft}>
              <Ionicons name="color-palette-outline" size={20} color={colors.textMedium} />
              <Text style={[styles.prefLabel, { color: colors.textDark }]}>App Theme</Text>
            </View>
            <View style={styles.themeCircles}>
              {THEME_OPTIONS.map(({ key, color }) => (
                <TouchableOpacity key={key} onPress={() => setTheme(key)} activeOpacity={0.8}>
                  <View style={[
                    styles.themeCircle,
                    { backgroundColor: color },
                    themeKey === key && styles.themeCircleActive,
                  ]} />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Name Edit Modal */}
      <Modal
        visible={editingName}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingName(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => setEditingName(false)} />
          <View style={[styles.modalBox, { backgroundColor: colors.cardBackground }]}>
            <Text style={[styles.modalTitle, { color: colors.textDark }]}>Edit Name</Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.inputBackground, color: colors.textDark }]}
              value={tempName}
              onChangeText={setTempName}
              placeholder="Your name..."
              placeholderTextColor={colors.textLight}
              autoFocus
              onSubmitEditing={saveName}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalCancelBtn, { backgroundColor: colors.inputBackground }]}
                onPress={() => setEditingName(false)}
              >
                <Text style={[styles.modalCancelText, { color: colors.textMedium }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSaveBtn, { backgroundColor: colors.primary }]}
                onPress={saveName}
              >
                <Text style={styles.modalSaveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    width: '100%',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profilePhotoContainer: {
    marginTop: 10,
    marginBottom: 16,
    position: 'relative',
  },
  profilePhoto: {
    width: 110,
    height: 110,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
    overflow: 'hidden',
  },
  photoImage: {
    width: '100%',
    height: '100%',
    borderRadius: 19,
  },
  editPhotoBtn: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  powerUserLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 4,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  profileName: {
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 38,
  },
  pencilIcon: {
    marginLeft: 8,
    marginTop: 4,
  },
  profileBio: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  velocityCard: {
    borderRadius: 24,
    padding: 22,
    width: '100%',
    marginBottom: 14,
  },
  velocityTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    lineHeight: 28,
    marginBottom: 4,
  },
  velocitySubtext: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    marginBottom: 10,
  },
  velocityRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  velocityNumber: {
    fontSize: 48,
    fontWeight: '900',
    color: '#FFFFFF',
    lineHeight: 54,
  },
  velocityUnit: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 8,
    fontWeight: '500',
  },
  streakCard: {
    borderRadius: 20,
    padding: 20,
    width: '100%',
    alignItems: 'center',
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  streakLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    marginTop: 8,
    marginBottom: 4,
  },
  streakValue: {
    fontSize: 22,
    fontWeight: '800',
  },
  masteryCard: {
    borderRadius: 20,
    padding: 18,
    width: '100%',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 2,
  },
  masterySubtext: {
    fontSize: 12,
    marginBottom: 14,
  },
  noCategoriesText: {
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 12,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
    gap: 12,
  },
  categoryIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryContent: {
    flex: 1,
  },
  categoryTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  categoryName: {
    fontSize: 13,
    fontWeight: '600',
  },
  categoryPercent: {
    fontSize: 13,
    fontWeight: '600',
  },
  barBg: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 3,
  },
  prefTitle: {
    fontSize: 22,
    fontWeight: '800',
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  prefCard: {
    borderRadius: 20,
    padding: 4,
    width: '100%',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  prefLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  prefLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  themeCircles: {
    flexDirection: 'row',
    gap: 8,
  },
  themeCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
  },
  themeCircleActive: {
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  signOutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },
  signOutText: {
    fontSize: 14,
    fontWeight: '500',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  modalBox: {
    borderRadius: 24,
    padding: 24,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 16,
  },
  modalInput: {
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 15,
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: '600',
  },
  modalSaveBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  modalSaveText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
