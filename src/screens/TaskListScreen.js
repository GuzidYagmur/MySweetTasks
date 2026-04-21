import { useTasks } from '../context/TaskContext';
import { useTheme } from '../context/ThemeContext';
import { useRouter } from 'expo-router';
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
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

function Header() {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <View style={styles.header}>
      <Text style={[styles.headerTitle, { color: colors.primary }]}>My Sweet Tasks</Text>
      <TouchableOpacity onPress={() => router.push('/profile')} activeOpacity={0.8}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Ionicons name="person" size={18} color={colors.white} />
        </View>
      </TouchableOpacity>
    </View>
  );
}

function ProgressCard({ total, done }) {
  const { colors } = useTheme();
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <View style={[styles.progressCard, { backgroundColor: colors.cardBackground }]}>
      <Text style={[styles.progressTitle, { color: colors.textDark }]}>Overall Progress</Text>
      <View style={styles.progressBadgeRow}>
        <View style={[styles.progressBadge, { backgroundColor: colors.accentTeal }]}>
          <Text style={[styles.progressBadgeText, { color: colors.white }]}>{done}/{total} DONE</Text>
        </View>
        <Text style={[styles.progressSubtext, { color: colors.textLight }]}>
          {percent >= 100 ? 'All done!' : percent >= 50 ? 'Almost there!' : 'Keep going!'}
        </Text>
      </View>
      <View style={styles.progressBarContainer}>
        <View style={[styles.progressBarBg, { backgroundColor: colors.inputBackground }]}>
          <LinearGradient
            colors={[colors.gradientStart, colors.gradientEnd]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.progressBarFill, { width: `${percent}%` }]}
          />
        </View>
        <Ionicons name="sparkles" size={16} color={colors.primaryLight} style={{ marginLeft: 6 }} />
      </View>
      <Text style={[styles.progressPercent, { color: colors.textLight }]}>
        {percent}% of your daily tasks completed
      </Text>
    </View>
  );
}

function PriorityCard({ task, onComplete }) {
  const { colors } = useTheme();
  if (!task) return null;
  return (
    <LinearGradient
      colors={[colors.gradientStart, colors.gradientEnd]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0 }}
      style={styles.priorityCard}
    >
      <View style={styles.priorityTop}>
        <Ionicons name="star-outline" size={20} color="rgba(255,255,255,0.7)" />
      </View>
      <Text style={styles.priorityLabel}>HIGH PRIORITY</Text>
      <Text style={styles.priorityTitle}>{task.title}</Text>
      {task.subtitle ? <Text style={styles.prioritySubtitle}>{task.subtitle}</Text> : null}
      <TouchableOpacity
        style={[styles.startBtn, { backgroundColor: colors.white }]}
        activeOpacity={0.8}
        onPress={() => onComplete(task.id)}
      >
        <Text style={[styles.startBtnText, { color: colors.primary }]}>Mark as Done</Text>
      </TouchableOpacity>
    </LinearGradient>
  );
}

function TaskItem({ task, onToggle, onDelete }) {
  const { colors } = useTheme();
  const handleOptions = () => {
    Alert.alert(task.title, null, [
      { text: 'Delete Task', style: 'destructive', onPress: () => onDelete(task.id) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };
  return (
    <View style={styles.taskItem}>
      <TouchableOpacity
        onPress={() => onToggle(task.id)}
        style={[
          styles.checkbox,
          { borderColor: colors.border },
          task.completed && { backgroundColor: colors.primary, borderColor: colors.primary },
        ]}
        activeOpacity={0.7}
      >
        {task.completed && <Ionicons name="checkmark" size={14} color={colors.white} />}
      </TouchableOpacity>
      <View style={styles.taskContent}>
        <View style={styles.taskTitleRow}>
          <Text style={[
            styles.taskTitle,
            { color: colors.textDark },
            task.completed && { textDecorationLine: 'line-through', color: colors.textLight },
          ]}>
            {task.title}
          </Text>
          {task.priority && (
            <View style={[styles.priorityBadge, styles[`priority${task.priority}`]]}>
              <Text style={[styles.priorityBadgeText, { color: colors.textMedium }]}>{task.priority}</Text>
            </View>
          )}
        </View>
        {task.subtitle ? (
          <View style={styles.taskSubRow}>
            {task.completed && (
              <Ionicons name="checkmark-circle" size={12} color={colors.success} style={{ marginRight: 3 }} />
            )}
            <Text style={[styles.taskSubtitle, { color: colors.textLight }]}>{task.subtitle}</Text>
          </View>
        ) : task.time ? (
          <View style={styles.taskSubRow}>
            <Ionicons name="time-outline" size={12} color={colors.textLight} style={{ marginRight: 3 }} />
            <Text style={[styles.taskSubtitle, { color: colors.textLight }]}>{task.time}</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.taskRight}>
        {task.category && (
          <View style={[styles.categoryBadge, { backgroundColor: colors.accentTeal }]}>
            <Text style={[styles.categoryText, { color: colors.white }]}>{task.category}</Text>
          </View>
        )}
        <TouchableOpacity onPress={handleOptions} style={styles.dotsBtn} activeOpacity={0.6}>
          <Ionicons name="ellipsis-horizontal" size={18} color={colors.textLight} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function TaskListScreen() {
  const router = useRouter();
  const { tasks, toggleTask, deleteTask } = useTasks();
  const { colors } = useTheme();
  const topPriorityTask = tasks.find(t => !t.completed && t.priority === 'High')
    ?? tasks.find(t => !t.completed);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      <StatusBar
        barStyle={colors.textDark === '#F0F0FF' ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <Header />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={[styles.pageTitle, { color: colors.textDark }]}>Today's</Text>
        <Text style={[styles.pageTitleAccent, { color: colors.accentPink }]}>Delight.</Text>
        <Text style={[styles.pageSubtitle, { color: colors.textLight }]}>
          Organize your day with a sprinkle of sweetness and style.
        </Text>

        <ProgressCard total={tasks.length} done={tasks.filter(t => t.completed).length} />
        <PriorityCard task={topPriorityTask} onComplete={toggleTask} />

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.textDark }]}>Your Tasks</Text>
          <TouchableOpacity onPress={() => router.push('/history')}>
            <Text style={[styles.viewAll, { color: colors.accentPink }]}>View History</Text>
          </TouchableOpacity>
        </View>

        {tasks.length === 0 ? (
          <TouchableOpacity
            style={[styles.emptyState, { backgroundColor: colors.cardBackground, borderColor: colors.border }]}
            onPress={() => router.push('/add')}
            activeOpacity={0.8}
          >
            <View style={[styles.emptyIconCircle, { backgroundColor: colors.cardPink }]}>
              <Ionicons name="add" size={32} color={colors.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.textDark }]}>No tasks yet!</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textLight }]}>
              Tap here to add your first sweet task and get started.
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={[styles.taskList, { backgroundColor: colors.cardBackground }]}>
            {[...tasks].sort((a, b) => a.completed - b.completed).slice(0, 5).map((task, index, arr) => (
              <View key={task.id}>
                <TaskItem task={task} onToggle={toggleTask} onDelete={deleteTask} />
                {index < arr.length - 1 && <View style={[styles.taskDivider, { backgroundColor: colors.border }]} />}
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary, shadowColor: colors.primary }]}
        activeOpacity={0.85}
        onPress={() => router.push('/add')}
      >
        <Ionicons name="add" size={28} color={colors.white} />
      </TouchableOpacity>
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
    lineHeight: 42,
  },
  pageTitleAccent: {
    fontSize: 36,
    fontWeight: '800',
    fontStyle: 'italic',
    lineHeight: 42,
  },
  pageSubtitle: {
    fontSize: 13,
    marginTop: 6,
    marginBottom: 20,
    lineHeight: 18,
  },
  progressCard: {
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  progressTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  progressBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  progressBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  progressBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  progressSubtext: {
    fontSize: 12,
  },
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  progressBarBg: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressPercent: {
    fontSize: 12,
  },
  priorityCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
  },
  priorityTop: {
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  priorityLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '600',
    letterSpacing: 1,
    marginBottom: 6,
  },
  prioritySubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    marginBottom: 12,
    marginTop: -8,
  },
  priorityTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 16,
    lineHeight: 26,
  },
  startBtn: {
    borderRadius: 20,
    paddingVertical: 10,
    alignItems: 'center',
  },
  startBtnText: {
    fontSize: 14,
    fontWeight: '700',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  viewAll: {
    fontSize: 13,
    fontWeight: '600',
  },
  taskList: {
    borderRadius: 20,
    paddingVertical: 4,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  taskContent: {
    flex: 1,
  },
  taskTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 2,
  },
  priorityBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  priorityHigh: {
    backgroundColor: '#FCE4EC',
  },
  priorityMedium: {
    backgroundColor: '#FFF3E0',
  },
  priorityLow: {
    backgroundColor: '#F1F8E9',
  },
  priorityBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
  taskTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  taskSubRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 3,
  },
  taskSubtitle: {
    fontSize: 12,
  },
  taskRight: {
    alignItems: 'flex-end',
  },
  taskDivider: {
    height: 1,
    marginHorizontal: 16,
  },
  dotsBtn: {
    padding: 4,
    marginLeft: 4,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
    borderRadius: 24,
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  emptyIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  fab: {
    position: 'absolute',
    bottom: 16,
    right: 20,
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
});
