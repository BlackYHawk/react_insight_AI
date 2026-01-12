import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useDispatch } from 'react-redux';
import planService from '../services/PlanService';
import analyticsService from '../services/AnalyticsService';
import { Plan } from '../types';
import Card from '../components/common/Card';
import OfflineIndicator from '../components/common/OfflineIndicator';
import LoadingState from '../components/common/LoadingState';
import { setPlans, updatePlan, deletePlan } from '../store/slices/plansSlice';
import { Colors, Typography, Spacing, BorderRadius, Elevation } from '../theme';

// Timeline Item Component - defined outside to avoid nested component warning
const TimelineItem = ({ plan, isLast, onPlanPress, onLongPress, onStatusUpdate, onDelete, getNextStatus, getStatusLabel }: {
  plan: Plan;
  isLast: boolean;
  onPlanPress: (id: string) => void;
  onLongPress: (plan: Plan) => void;
  onStatusUpdate: (id: string, status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED') => void;
  onDelete: (id: string) => void;
  getNextStatus: (status: string) => 'ACTIVE' | 'COMPLETED' | 'CANCELLED';
  getStatusLabel: (status: string) => string;
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return Colors.status.active;
      case 'COMPLETED': return Colors.status.completed;
      case 'CANCELLED': return Colors.status.cancelled;
      default: return Colors.primary.main;
    }
  };

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return '#E3F2FD';
      case 'COMPLETED': return '#E8F5E9';
      case 'CANCELLED': return '#F5F5F5';
      default: return '#E3F2FD';
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  return (
    <View style={styles.timelineContainer}>
      {/* 时间轴线条 */}
      {!isLast && <View style={styles.timelineLine} />}

      {/* 时间轴节点 */}
      <View style={[styles.timelineDot, { backgroundColor: getStatusColor(plan.status) }]} />

      {/* 内容卡片 */}
      <TouchableOpacity
        style={styles.timelineCard}
        onPress={() => onPlanPress(plan.id)}
        onLongPress={() => onLongPress(plan)}
        delayLongPress={500}
        activeOpacity={1}
      >
        <Card style={styles.timelineCardInner}>
          <View style={styles.timelineContentWrapper}>
            <View style={styles.timelineHeader}>
              <View style={styles.timelineTimeInfo}>
                <Text style={styles.timelineTime}>
                  {formatTime(plan.startTime)} - {formatTime(plan.endTime)}
                </Text>
                <Text style={styles.timelineDate}>
                  {new Date(plan.startTime).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    weekday: 'short',
                  })}
                </Text>
              </View>
              <View style={[styles.timelineStatusChip, { backgroundColor: getStatusBgColor(plan.status) }]}>
                <Text style={[styles.timelineStatusText, { color: getStatusColor(plan.status) }]}>
                  {getStatusLabel(plan.status)}
                </Text>
              </View>
            </View>

            <Text style={styles.timelineContent} numberOfLines={2}>
              {plan.content}
            </Text>

            {plan.tags && plan.tags.length > 0 && (
              <View style={styles.timelineTags}>
                {plan.tags.map((tag, index) => (
                  <View key={index} style={[styles.timelineTag, { backgroundColor: tag.color + '20' }]}>
                    <Text style={[styles.timelineTagText, { color: tag.color }]}>
                      {tag.name}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {plan.location && (
              <View style={styles.timelineLocation}>
                <Text style={styles.timelineLocationText}>📍 {plan.location.name}</Text>
              </View>
            )}

            <View style={styles.timelineFooter}>
              <TouchableOpacity
                style={styles.timelineDeleteButton}
                onPress={() => {
                  Alert.alert(
                    'Delete Plan',
                    'Are you sure you want to delete this plan?',
                    [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Delete',
                        style: 'destructive',
                        onPress: () => onDelete(plan.id),
                      },
                    ]
                  );
                }}
              >
                <Text style={styles.timelineDeleteText}>Delete</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.timelineActionButton}
                onPress={() => onStatusUpdate(plan.id, getNextStatus(plan.status))}
              >
                <Text style={styles.timelineActionText}>
                  {plan.status === 'ACTIVE' ? 'Mark Complete' :
                   plan.status === 'COMPLETED' ? 'Mark Active' :
                   'Reactivate'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    </View>
  );
};

function PlanListScreen({ navigation }: any) {
  const dispatch = useDispatch();
  const [allPlans, setAllPlans] = useState<Plan[]>([]);
  const [plans, setFilteredPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());

  const getNextStatus = useCallback((currentStatus: string): 'ACTIVE' | 'COMPLETED' | 'CANCELLED' => {
    switch (currentStatus) {
      case 'ACTIVE': return 'COMPLETED';
      case 'COMPLETED': return 'ACTIVE';
      case 'CANCELLED': return 'ACTIVE';
      default: return 'ACTIVE';
    }
  }, []);

  const getStatusLabel = useCallback((status: string) => {
    switch (status) {
      case 'ACTIVE': return 'Active';
      case 'COMPLETED': return 'Completed';
      case 'CANCELLED': return 'Cancelled';
      default: return status;
    }
  }, []);

  const loadPlans = useCallback(async () => {
    try {
      const fetchedPlans = await planService.getPlans();
      setAllPlans(fetchedPlans);
      dispatch(setPlans(fetchedPlans));
    } catch (error) {
      console.error('Failed to load plans:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [dispatch]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadPlans();
  }, [loadPlans]);

  const filterPlansByDate = useCallback(() => {
    const filtered = allPlans.filter(plan => {
      const planDate = new Date(plan.startTime);
      return planDate.toDateString() === currentDate.toDateString();
    });

    // Sort by start time ascending
    filtered.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
    setFilteredPlans(filtered);
  }, [allPlans, currentDate]);

  const goToPreviousDay = useCallback(() => {
    const prevDay = new Date(currentDate);
    prevDay.setDate(prevDay.getDate() - 1);
    setCurrentDate(prevDay);
  }, [currentDate]);

  const goToNextDay = useCallback(() => {
    const nextDay = new Date(currentDate);
    nextDay.setDate(nextDay.getDate() + 1);
    setCurrentDate(nextDay);
  }, [currentDate]);

  const goToToday = useCallback(() => {
    setCurrentDate(new Date());
  }, []);

  const formatDateHeader = useCallback((date: Date) => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Tomorrow';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      });
    }
  }, []);

  const handlePlanPress = useCallback((planId: string) => {
    analyticsService.trackButtonClick('plan_item', 'PlanList');
    navigation.navigate('EditPlan', { planId });
  }, [navigation]);

  const handleStatusUpdate = useCallback(async (planId: string, newStatus: 'ACTIVE' | 'COMPLETED' | 'CANCELLED') => {
    try {
      analyticsService.trackButtonClick('status_update', 'PlanList');
      const updatedPlan = await planService.updatePlan(planId, { status: newStatus });
      dispatch(updatePlan(updatedPlan));
      await loadPlans();
    } catch (error) {
      console.error('Failed to update plan status:', error);
      Alert.alert('Error', 'Failed to update plan status');
    }
  }, [dispatch, loadPlans]);

  const confirmDelete = useCallback(async (planId: string) => {
    try {
      await planService.deletePlan(planId);
      dispatch(deletePlan(planId));
      await loadPlans();
    } catch (error) {
      console.error('Failed to delete plan:', error);
      Alert.alert('Error', 'Failed to delete plan');
    }
  }, [dispatch, loadPlans]);

  const renderPlan = useCallback(({ item, index }: { item: Plan; index: number }) => {
    const handleItemLongPress = (plan: Plan) => {
      Alert.alert(
        'Delete Plan',
        'Are you sure you want to delete this plan?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: () => confirmDelete(plan.id),
          },
        ]
      );
    };

    return (
      <TimelineItem
        plan={item}
        isLast={index === plans.length - 1}
        onPlanPress={handlePlanPress}
        onLongPress={handleItemLongPress}
        onStatusUpdate={handleStatusUpdate}
        onDelete={confirmDelete}
        getNextStatus={getNextStatus}
        getStatusLabel={getStatusLabel}
      />
    );
  }, [plans.length, handlePlanPress, handleStatusUpdate, getNextStatus, getStatusLabel, confirmDelete]);

  useEffect(() => {
    analyticsService.trackScreen('PlanList');
    loadPlans();
  }, [loadPlans]);

  useEffect(() => {
    filterPlansByDate();
  }, [filterPlansByDate]);

  return (
    <View style={styles.container}>
      {/* Date Navigation Header */}
      <View style={styles.dateHeader}>
        <TouchableOpacity style={styles.dateNavButton} onPress={goToPreviousDay}>
          <Text style={styles.dateNavArrow}>‹</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.dateDisplay} onPress={goToToday}>
          <Text style={styles.dateTitle}>{formatDateHeader(currentDate)}</Text>
          <Text style={styles.dateSubtitle}>
            {currentDate.toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.dateNavButton} onPress={goToNextDay}>
          <Text style={styles.dateNavArrow}>›</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <LoadingState type="list" count={5} testID="plan-list-loading" />
      ) : plans.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No plans yet</Text>
          <Text style={styles.emptySubtext}>Create your first plan to get started!</Text>
        </View>
      ) : (
        <FlatList
          data={plans}
          renderItem={renderPlan}
          keyExtractor={(item) => item.id}
          style={styles.list}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[Colors.primary.main]}
              tintColor={Colors.primary.main}
            />
          }
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          analyticsService.trackButtonClick('create_plan_fab', 'PlanList');
          navigation.navigate('VoiceInput');
        }}
        activeOpacity={0.8}
      >
        <Text style={styles.fabIcon}>🎤</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.fabSecondary}
        onPress={() => {
          analyticsService.trackButtonClick('create_plan_text', 'PlanList');
          navigation.navigate('CreatePlan');
        }}
        activeOpacity={0.8}
      >
        <Text style={styles.fabSecondaryIcon}>+</Text>
      </TouchableOpacity>

      <OfflineIndicator position="top" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.default,
  },
  // Date Header Styles
  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.surface.default,
    ...Elevation.level1,
  },
  dateNavButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary.container,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateNavArrow: {
    ...Typography.headlineSmall,
    color: Colors.primary.onContainer,
    marginTop: -2,
  },
  dateDisplay: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  dateTitle: {
    ...Typography.headlineSmall,
    color: Colors.text.primary,
    marginBottom: 2,
  },
  dateSubtitle: {
    ...Typography.bodySmall,
    color: Colors.text.secondary,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingTop: Spacing.md,
    paddingBottom: 120,
    paddingHorizontal: 0,
  },
  // 时间轴样式
  timelineContainer: {
    flexDirection: 'row',
    marginBottom: Spacing.lg,
    position: 'relative',
  },
  timelineLine: {
    position: 'absolute',
    left: 25,
    top: 40,
    bottom: -Spacing.lg,
    width: 2,
    backgroundColor: Colors.border.default,
    zIndex: 0,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: Spacing.md,
    marginTop: Spacing.sm,
    zIndex: 1,
    borderWidth: 2,
    borderColor: Colors.background.default,
    marginLeft: 19,
  },
  timelineCard: {
    flex: 1,
    position: 'relative',
  },
  timelineCardInner: {
    flex: 1,
    backgroundColor: Colors.surface.elevated,
    borderRadius: BorderRadius.md,
    padding: 0,
    margin: 0,
    zIndex: 2,
    ...Elevation.level1,
  },
  timelineContentWrapper: {
    padding: Spacing.md,
  },
  timelineHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  timelineTimeInfo: {
    flex: 1,
  },
  timelineTime: {
    ...Typography.bodyLarge,
    color: Colors.text.primary,
    marginBottom: 2,
  },
  timelineDate: {
    ...Typography.bodySmall,
    color: Colors.text.secondary,
  },
  timelineStatusChip: {
    paddingVertical: 4,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  timelineStatusText: {
    ...Typography.labelSmall,
  },
  timelineContent: {
    ...Typography.bodyMedium,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  timelineTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  timelineTag: {
    paddingVertical: 2,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  timelineTagText: {
    ...Typography.labelSmall,
  },
  timelineLocation: {
    marginTop: Spacing.xs,
  },
  timelineLocationText: {
    ...Typography.bodySmall,
    color: Colors.text.secondary,
  },
  timelineFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border.light,
  },
  timelineDeleteButton: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
  },
  timelineDeleteText: {
    ...Typography.labelMedium,
    color: Colors.status.cancelled,
  },
  timelineActionButton: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
  },
  timelineActionText: {
    ...Typography.labelMedium,
    color: Colors.primary.main,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xxl,
  },
  emptyText: {
    ...Typography.titleLarge,
    color: Colors.text.primary,
    marginBottom: Spacing.sm,
  },
  emptySubtext: {
    ...Typography.bodyMedium,
    color: Colors.text.secondary,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: Spacing.md,
    bottom: Spacing.lg,
    width: 56,
    height: 56,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.primary.main,
    alignItems: 'center',
    justifyContent: 'center',
    ...Elevation.level3,
  },
  fabIcon: {
    fontSize: 24,
  },
  fabSecondary: {
    position: 'absolute',
    right: Spacing.md,
    bottom: Spacing.lg + 56 + Spacing.sm,
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary.container,
    alignItems: 'center',
    justifyContent: 'center',
    ...Elevation.level2,
  },
  fabSecondaryIcon: {
    fontSize: 24,
    color: Colors.primary.onContainer,
  },
});

export default PlanListScreen;
