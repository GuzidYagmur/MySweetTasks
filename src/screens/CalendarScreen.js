import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme/colors';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year, month) {
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1;
}

function CalendarWidget({ selectedDate, onSelectDate }) {
  const [viewMonth, setViewMonth] = useState(new Date().getMonth());
  const [viewYear, setViewYear] = useState(new Date().getFullYear());
  const today = new Date();

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);

  const goToPrev = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear(y => y - 1);
    } else {
      setViewMonth(m => m - 1);
    }
  };

  const goToNext = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear(y => y + 1);
    } else {
      setViewMonth(m => m + 1);
    }
  };

  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const isToday = (d) =>
    d === today.getDate() && viewMonth === today.getMonth() && viewYear === today.getFullYear();

  const isSelected = (d) =>
    d !== null && selectedDate &&
    d === selectedDate.getDate() &&
    viewMonth === selectedDate.getMonth() &&
    viewYear === selectedDate.getFullYear();

  return (
    <View style={styles.calendarCard}>
      <View style={styles.calendarHeader}>
        <Text style={styles.calendarMonthTitle}>
          {MONTHS[viewMonth]}{'\n'}{viewYear}
        </Text>
        <View style={styles.calendarNavRow}>
          <TouchableOpacity style={styles.navBtn} onPress={goToPrev}>
            <Ionicons name="chevron-back" size={16} color={COLORS.textMedium} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.navBtn} onPress={goToNext}>
            <Ionicons name="chevron-forward" size={16} color={COLORS.textMedium} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.dayLabelsRow}>
        {DAYS.map(d => (
          <Text key={d} style={styles.dayLabel}>{d}</Text>
        ))}
      </View>

      <View style={styles.daysGrid}>
        {cells.map((day, i) => (
          <TouchableOpacity
            key={i}
            style={styles.dayCell}
            onPress={() => day && onSelectDate(new Date(viewYear, viewMonth, day))}
            activeOpacity={day ? 0.7 : 1}
            disabled={!day}
          >
            {day ? (
              <View style={[
                styles.dayNumber,
                isSelected(day) && styles.daySelected,
                isToday(day) && !isSelected(day) && styles.dayToday,
              ]}>
                <Text style={[
                  styles.dayText,
                  isSelected(day) && styles.dayTextSelected,
                  isToday(day) && !isSelected(day) && styles.dayTextToday,
                ]}>
                  {day}
                </Text>
                {isSelected(day) && <View style={styles.selectedDot} />}
              </View>
            ) : <View style={styles.dayNumber} />}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const TIMELINE_EVENTS = [
  {
    id: '1',
    time: '09:00',
    title: 'Morning Coffee & Emails',
    subtitle: 'Reviewing the week\'s priority list',
    icon: 'cafe',
    iconColor: '#E91E8C',
    iconBg: '#FCE4EC',
  },
  {
    id: '2',
    time: '11:30',
    title: 'Grocery Shopping',
    subtitle: 'Pick up fresh berries and cream',
    icon: 'basket',
    iconColor: '#00897B',
    iconBg: '#E0F2F1',
  },
  {
    id: '3',
    time: '14:00',
    title: 'Design Sync with Team',
    subtitle: 'Zoom Meeting • Shared Agenda',
    icon: 'videocam',
    iconColor: COLORS.primary,
    iconBg: COLORS.cardPink,
    hasDot: true,
  },
];

function TimelineEvent({ event, isLast }) {
  return (
    <View style={styles.timelineRow}>
      <View style={styles.timelineLeft}>
        <Text style={styles.timelineTime}>{event.time}</Text>
        {!isLast && <View style={styles.timelineLine} />}
      </View>
      <View style={[styles.timelineCard, event.hasDot && styles.timelineCardActive]}>
        <View style={styles.timelineCardContent}>
          {event.hasDot && <View style={styles.activeDot} />}
          <View style={{ flex: 1 }}>
            <Text style={styles.timelineTitle}>{event.title}</Text>
            <Text style={styles.timelineSubtitle}>{event.subtitle}</Text>
          </View>
        </View>
        <View style={[styles.timelineIcon, { backgroundColor: event.iconBg }]}>
          <Ionicons name={event.icon} size={18} color={event.iconColor} />
        </View>
      </View>
    </View>
  );
}

export default function CalendarScreen() {
  const [selectedDate, setSelectedDate] = useState(new Date());

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Sweet Tasks</Text>
        <TouchableOpacity>
          <View style={styles.avatar}>
            <Ionicons name="person" size={18} color={COLORS.white} />
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.scheduleLabel}>YOUR SCHEDULE</Text>
        <Text style={styles.pageTitle}>Today's</Text>
        <Text style={styles.pageTitleAccent}>Confections</Text>

        <CalendarWidget selectedDate={selectedDate} onSelectDate={setSelectedDate} />

        {/* Next Up Card */}
        <LinearGradient
          colors={[COLORS.gradientStart, COLORS.gradientEnd]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.nextUpCard}
        >
          <View style={styles.nextUpBadge}>
            <Text style={styles.nextUpBadgeText}>Next Up</Text>
          </View>
          <Text style={styles.nextUpTitle}>Design Sync with{'\n'}Team</Text>
          <Text style={styles.nextUpTime}>14:00 - 15:30</Text>
          <View style={styles.nextUpAvatars}>
            {[COLORS.accentTeal, COLORS.white, COLORS.accentPink].map((color, i) => (
              <View
                key={i}
                style={[styles.nextUpAvatar, { backgroundColor: color, marginLeft: i > 0 ? -8 : 0 }]}
              >
                <Ionicons name="person" size={12} color={COLORS.primary} />
              </View>
            ))}
            <View style={[styles.nextUpAvatar, styles.nextUpAvatarMore, { marginLeft: -8 }]}>
              <Text style={styles.nextUpAvatarMoreText}>+3</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Anniversary Card */}
        <View style={styles.anniversaryCard}>
          <View style={[styles.anniversaryIcon, { backgroundColor: COLORS.accentTealLight }]}>
            <Ionicons name="gift-outline" size={20} color={COLORS.accentTeal} />
          </View>
          <View>
            <Text style={styles.anniversaryTitle}>Work Anniversary</Text>
            <Text style={styles.anniversarySubtitle}>Today • Celebrate with Sarah</Text>
          </View>
        </View>

        {/* Timeline */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Timeline</Text>
          <TouchableOpacity>
            <Text style={styles.viewAll}>View all</Text>
          </TouchableOpacity>
        </View>

        <View>
          {TIMELINE_EVENTS.map((event, index) => (
            <TimelineEvent
              key={event.id}
              event={event}
              isLast={index === TIMELINE_EVENTS.length - 1}
            />
          ))}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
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
    color: COLORS.primary,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduleLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  pageTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: COLORS.textDark,
    lineHeight: 42,
  },
  pageTitleAccent: {
    fontSize: 36,
    fontWeight: '800',
    color: COLORS.accentPink,
    marginBottom: 20,
    lineHeight: 42,
  },
  // Calendar
  calendarCard: {
    backgroundColor: COLORS.cardBackground,
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  calendarHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  calendarMonthTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textDark,
    lineHeight: 24,
  },
  calendarNavRow: {
    flexDirection: 'row',
    gap: 8,
  },
  navBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.cardBackground,
  },
  dayLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  dayLabel: {
    width: 32,
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%',
    alignItems: 'center',
    marginBottom: 4,
  },
  dayNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  daySelected: {
    backgroundColor: COLORS.primary,
  },
  dayToday: {
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  dayText: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textDark,
  },
  dayTextSelected: {
    color: COLORS.white,
    fontWeight: '700',
  },
  dayTextToday: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  selectedDot: {
    position: 'absolute',
    bottom: 3,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.accentPink,
  },
  // Next Up card
  nextUpCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 12,
  },
  nextUpBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 12,
    marginBottom: 10,
  },
  nextUpBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.white,
  },
  nextUpTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 6,
    lineHeight: 30,
  },
  nextUpTime: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.75)',
    marginBottom: 14,
  },
  nextUpAvatars: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  nextUpAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nextUpAvatarMore: {
    backgroundColor: COLORS.accentPink,
  },
  nextUpAvatarMoreText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.white,
  },
  // Anniversary card
  anniversaryCard: {
    backgroundColor: COLORS.accentTeal,
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 24,
  },
  anniversaryIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  anniversaryTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
  anniversarySubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  // Section header
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  viewAll: {
    fontSize: 13,
    color: COLORS.accentPink,
    fontWeight: '600',
  },
  // Timeline
  timelineRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  timelineLeft: {
    width: 52,
    alignItems: 'center',
  },
  timelineTime: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMedium,
    marginBottom: 6,
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: COLORS.border,
    borderRadius: 1,
  },
  timelineCard: {
    flex: 1,
    backgroundColor: COLORS.cardBackground,
    borderRadius: 16,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  timelineCardActive: {
    backgroundColor: COLORS.cardPink,
  },
  timelineCardContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.accentPink,
    marginRight: 8,
    marginTop: 4,
  },
  timelineTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textDark,
    marginBottom: 3,
  },
  timelineSubtitle: {
    fontSize: 12,
    color: COLORS.textLight,
    lineHeight: 16,
  },
  timelineIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
});
