import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTasks } from '../context/TaskContext';
import { useTheme } from '../context/ThemeContext';

const PRIORITIES = ['High', 'Medium', 'Low'];
const DEFAULT_CATEGORIES = ['Personal', 'Work', 'Errands', 'Hobbies'];

export default function AddTaskScreen() {
  const router = useRouter();
  const { addTask } = useTasks();
  const { colors } = useTheme();
  const [taskName, setTaskName] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('High');
  const [category, setCategory] = useState('Personal');
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [modalVisible, setModalVisible] = useState(false);
  const [newCategory, setNewCategory] = useState('');

  useEffect(() => {
    AsyncStorage.getItem('categories_data').then(raw => {
      if (raw) setCategories(JSON.parse(raw));
    });
  }, []);

  const handleAddCategory = () => {
    const trimmed = newCategory.trim();
    if (!trimmed) return;
    if (categories.includes(trimmed)) {
      Alert.alert('Already exists', `"${trimmed}" is already in your categories.`);
      return;
    }
    const updated = [...categories, trimmed];
    setCategories(updated);
    AsyncStorage.setItem('categories_data', JSON.stringify(updated));
    setCategory(trimmed);
    setNewCategory('');
    setModalVisible(false);
  };

  const clearForm = () => {
    setTaskName('');
    setDescription('');
    setPriority('High');
    setCategory('Personal');
  };

  const handleSave = () => {
    if (!taskName.trim()) {
      Alert.alert('Oops!', 'Please enter a task name.');
      return;
    }
    addTask({ title: taskName.trim(), description: description.trim(), priority, category });
    clearForm();
    Alert.alert(
      'Task Saved!',
      `"${taskName}" has been added to your sweet tasks.`,
      [{ text: 'Great!', onPress: () => router.push('/') }]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <StatusBar
        barStyle={colors.textDark === '#F0F0FF' ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />

      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.primary }]}>My Sweet Tasks</Text>
        <TouchableOpacity onPress={() => router.push('/profile')} activeOpacity={0.8}>
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <Ionicons name="person" size={18} color={colors.white} />
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.pageTitle, { color: colors.primary }]}>New Task</Text>
        <Text style={[styles.pageSubtitle, { color: colors.textLight }]}>
          What's the next sweet goal on your list?
        </Text>

        {/* Task Name */}
        <View style={[styles.fieldContainer, { backgroundColor: colors.inputBackground }]}>
          <Text style={[styles.fieldLabel, { color: colors.textMedium }]}>TASK NAME</Text>
          <TextInput
            style={[styles.input, { color: colors.textDark }]}
            placeholder="e.g., Bake Raspberry Tarts"
            placeholderTextColor={colors.textLight}
            value={taskName}
            onChangeText={setTaskName}
          />
        </View>

        {/* Description */}
        <View style={[styles.fieldContainer, { backgroundColor: colors.inputBackground }]}>
          <Text style={[styles.fieldLabel, { color: colors.textMedium }]}>DESCRIPTION</Text>
          <TextInput
            style={[styles.input, styles.inputMultiline, { color: colors.textDark }]}
            placeholder="Add some lovely details about this task..."
            placeholderTextColor={colors.textLight}
            multiline
            numberOfLines={3}
            value={description}
            onChangeText={setDescription}
            textAlignVertical="top"
          />
        </View>

        {/* Priority Level */}
        <View style={[styles.fieldContainer, { backgroundColor: colors.inputBackground }]}>
          <Text style={[styles.fieldLabel, { color: colors.textMedium }]}>PRIORITY LEVEL</Text>
          <View style={styles.pillRow}>
            {PRIORITIES.map(p => (
              <TouchableOpacity
                key={p}
                style={[
                  styles.priorityPill,
                  { backgroundColor: colors.cardBackground },
                  priority === p && { backgroundColor: colors.primary },
                ]}
                onPress={() => setPriority(p)}
                activeOpacity={0.7}
              >
                <Text style={[
                  styles.priorityPillText,
                  { color: colors.textMedium },
                  priority === p && { color: colors.white },
                ]}>
                  {p}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Category */}
        <View style={[styles.fieldContainer, { backgroundColor: colors.inputBackground }]}>
          <Text style={[styles.fieldLabel, { color: colors.textMedium }]}>CATEGORY</Text>
          <View style={styles.categoryGrid}>
            {categories.map(cat => (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryPill,
                  { backgroundColor: colors.cardBackground },
                  category === cat && { backgroundColor: colors.accentTeal },
                ]}
                onPress={() => setCategory(cat)}
                activeOpacity={0.7}
              >
                <Text style={[
                  styles.categoryPillText,
                  { color: colors.textMedium },
                  category === cat && { color: colors.white },
                ]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.categoryAddBtn, { backgroundColor: colors.cardBackground }]}
              activeOpacity={0.7}
              onPress={() => setModalVisible(true)}
            >
              <Ionicons name="add" size={18} color={colors.textLight} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity onPress={handleSave} activeOpacity={0.85} style={{ marginTop: 16 }}>
          <LinearGradient
            colors={[colors.accentPink, colors.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.saveBtn}
          >
            <Text style={styles.saveBtnText}>Save Task</Text>
            <Ionicons name="checkmark-circle" size={22} color={colors.white} />
          </LinearGradient>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal visible={modalVisible} transparent animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
          <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => setModalVisible(false)} />
          <View style={[styles.modalBox, { backgroundColor: colors.white }]}>
            <Text style={[styles.modalTitle, { color: colors.textDark }]}>New Category</Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.inputBackground, color: colors.textDark }]}
              placeholder="e.g., Health, Finance..."
              placeholderTextColor={colors.textLight}
              value={newCategory}
              onChangeText={setNewCategory}
              autoFocus
              onSubmitEditing={handleAddCategory}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalCancelBtn, { backgroundColor: colors.inputBackground }]}
                onPress={() => { setModalVisible(false); setNewCategory(''); }}
              >
                <Text style={[styles.modalCancelText, { color: colors.textMedium }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalAddBtn, { backgroundColor: colors.primary }]}
                onPress={handleAddCategory}
              >
                <Text style={styles.modalAddText}>Add</Text>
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
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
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
  pageTitle: {
    fontSize: 36,
    fontWeight: '800',
    marginTop: 4,
    marginBottom: 6,
  },
  pageSubtitle: {
    fontSize: 14,
    marginBottom: 28,
    lineHeight: 20,
  },
  fieldContainer: {
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 10,
  },
  input: {
    fontSize: 15,
    padding: 0,
  },
  inputMultiline: {
    minHeight: 60,
  },
  pillRow: {
    flexDirection: 'row',
    gap: 10,
  },
  priorityPill: {
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 20,
  },
  priorityPillText: {
    fontSize: 14,
    fontWeight: '600',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    alignItems: 'center',
  },
  categoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
  },
  categoryPillText: {
    fontSize: 14,
    fontWeight: '600',
  },
  categoryAddBtn: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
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
    shadowOpacity: 0.15,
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
  modalAddBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  modalAddText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  saveBtn: {
    borderRadius: 30,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  saveBtnText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
