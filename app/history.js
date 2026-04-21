import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTasks } from '../src/context/TaskContext';
import { COLORS } from '../src/theme/colors';

const FILTERS = ['All', 'Completed', 'Pending'];

export default function HistoryScreen() {
  const router = useRouter();
  const { tasks, toggleTask, deleteTask } = useTasks();

  const handleOptions = (task) => {
    Alert.alert(task.title, null, [
      { text: 'Delete Task', style: 'destructive', onPress: () => deleteTask(task.id) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };
  const [filter, setFilter] = useState('All');

  const filtered = tasks
    .filter(t => {
      if (filter === 'Completed') return t.completed;
      if (filter === 'Pending') return !t.completed;
      return true;
    })
    .sort((a, b) => a.completed - b.completed);

  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Tasks</Text>
        <View style={{ width: 36 }} />
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>{tasks.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={[styles.statBox, styles.statBoxMiddle]}>
          <Text style={[styles.statNum, { color: COLORS.white }]}>{completedCount}</Text>
          <Text style={[styles.statLabel, { color: 'rgba(255,255,255,0.8)' }]}>Completed</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>{tasks.length - completedCount}</Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
      </View>

      <View style={styles.filterRow}>
        {FILTERS.map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
            onPress={() => setFilter(f)}
            activeOpacity={0.7}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="checkmark-done-circle-outline" size={48} color={COLORS.border} />
            <Text style={styles.emptyText}>No tasks here yet</Text>
          </View>
        ) : (
          filtered.map(task => (
            <View key={task.id} style={styles.taskCard}>
              <TouchableOpacity
                onPress={() => toggleTask(task.id)}
                style={[styles.checkbox, task.completed && styles.checkboxDone]}
                activeOpacity={0.7}
              >
                {task.completed && <Ionicons name="checkmark" size={14} color={COLORS.white} />}
              </TouchableOpacity>
              <View style={styles.taskContent}>
                <Text style={[styles.taskTitle, task.completed && styles.taskTitleDone]}>
                  {task.title}
                </Text>
                {task.subtitle ? (
                  <Text style={styles.taskSubtitle}>{task.subtitle}</Text>
                ) : task.time ? (
                  <View style={styles.timeRow}>
                    <Ionicons name="time-outline" size={12} color={COLORS.textLight} />
                    <Text style={styles.taskSubtitle}> {task.time}</Text>
                  </View>
                ) : null}
              </View>
              {task.category && (
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryText}>{task.category}</Text>
                </View>
              )}
              <TouchableOpacity onPress={() => handleOptions(task)} style={styles.dotsBtn} activeOpacity={0.6}>
                <Ionicons name="ellipsis-horizontal" size={18} color={COLORS.textLight} />
              </TouchableOpacity>
            </View>
          ))
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.cardBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  statsRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: COLORS.cardBackground,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
  },
  statBoxMiddle: {
    backgroundColor: COLORS.primary,
  },
  statNum: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textLight,
    fontWeight: '500',
    marginTop: 2,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 8,
    marginBottom: 16,
  },
  filterBtn: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.cardBackground,
  },
  filterBtnActive: {
    backgroundColor: COLORS.primary,
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMedium,
  },
  filterTextActive: {
    color: COLORS.white,
  },
  list: {
    paddingHorizontal: 20,
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBackground,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkboxDone: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  taskContent: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textDark,
  },
  taskTitleDone: {
    textDecorationLine: 'line-through',
    color: COLORS.textLight,
  },
  taskSubtitle: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 2,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  dotsBtn: {
    padding: 4,
    marginLeft: 4,
  },
  categoryBadge: {
    backgroundColor: COLORS.accentTeal,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 11,
    color: COLORS.white,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    color: COLORS.textLight,
    fontWeight: '500',
  },
});
