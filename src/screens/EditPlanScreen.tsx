import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import LoadingState from '../components/common/LoadingState';
import TagSelector from '../components/forms/TagSelector';
import LocationSelector from '../components/forms/LocationSelector';
import TimeRangePicker from '../components/forms/TimeRangePicker';
import planService from '../services/PlanService';
import { validatePlanContent, validateTimeRange } from '../utils/validation';
import { Plan, Tag, Location } from '../types';
import { formatDateChinese } from '../utils/date-fns';

interface EditPlanScreenProps {
  navigation: any;
  route: any;
}

export default function EditPlanScreen({ navigation, route }: EditPlanScreenProps) {
  const { planId } = route.params;

  const [content, setContent] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [status, setStatus] = useState<'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED'>('ACTIVE');
  const [selectedTags, setSelectedTags] = useState<Tag[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [availableTags, setAvailableTags] = useState<Tag[]>([]);
  const [availableLocations, setAvailableLocations] = useState<Location[]>([]);
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPlan();
  }, []);

  const loadPlan = async () => {
    try {
      const [plan, tags, locations] = await Promise.all([
        planService.getPlanById(planId),
        planService.getTags(),
        planService.getLocations(),
      ]);

      if (plan) {
        setContent(plan.content);
        setStartTime(plan.startTime);
        setEndTime(plan.endTime);
        setStatus(plan.status);

        // Set tags if plan has them
        if (plan.tags && plan.tags.length > 0) {
          setSelectedTags(plan.tags);
        }

        // Set location if plan has one
        if (plan.locationId && locations.length > 0) {
          const location = locations.find(loc => loc.id === plan.locationId);
          if (location) {
            setSelectedLocation(location);
          }
        }

        setAvailableTags(tags);
        setAvailableLocations(locations);
      } else {
        Alert.alert('Error', 'Plan not found', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      }
    } catch (error) {
      console.error('Failed to load plan:', error);
      Alert.alert('Error', 'Failed to load plan', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const autoSave = async () => {
    // Only save if content is not empty
    if (!content.trim()) {
      return;
    }

    try {
      await planService.updatePlan(planId, {
        content,
        startTime,
        endTime,
        status,
        locationId: selectedLocation?.id,
      });
    } catch (error) {
      console.error('Failed to auto-save plan:', error);
    }
  };

  // Auto-save when any field changes
  useEffect(() => {
    if (!loading) {
      const timeoutId = setTimeout(() => {
        autoSave();
      }, 500); // Debounce 500ms

      return () => clearTimeout(timeoutId);
    }
  }, [content, startTime, endTime, status, selectedLocation, loading]);

  const handleDelete = () => {
    Alert.alert(
      'Delete Plan',
      'Are you sure you want to delete this plan? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: confirmDelete,
        },
      ]
    );
  };

  const confirmDelete = async () => {
    try {
      await planService.deletePlan(planId);
      Alert.alert(
        'Success',
        'Plan deleted successfully',
        [{ text: 'OK', onPress: () => navigation.navigate('PlanList') }]
      );
    } catch (error) {
      Alert.alert(
        'Error',
        'Failed to delete plan. Please try again.',
        [{ text: 'OK' }]
      );
      console.error('Failed to delete plan:', error);
    }
  };

  if (loading) {
    return <LoadingState type="form" count={5} testID="edit-plan-loading" />;
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <Text style={styles.title}>Edit Plan</Text>

        <Input
          label="Plan Content"
          value={content}
          onChangeText={setContent}
          placeholder="What do you need to do?"
          multiline
          numberOfLines={4}
          error={errors.content}
        />

        <View style={styles.statusContainer}>
          <Text style={styles.label}>Status</Text>
          <View style={styles.statusOptions}>
            {['ACTIVE', 'COMPLETED', 'CANCELLED', 'EXPIRED'].map((statusOption) => (
              <Button
                key={statusOption}
                title={statusOption}
                onPress={() => setStatus(statusOption as any)}
                variant={status === statusOption ? 'primary' : 'secondary'}
                style={styles.statusButton}
              />
            ))}
          </View>
        </View>

        <TimeRangePicker
          startTime={startTime}
          endTime={endTime}
          onStartTimeChange={setStartTime}
          onEndTimeChange={setEndTime}
        />

        <TagSelector
          label="Tags"
          selectedTags={selectedTags}
          onTagsChange={(tags) => setSelectedTags(tags)}
          availableTags={availableTags.filter(tag =>
            !selectedTags.some(selectedTag => selectedTag.id === tag.id)
          )}
        />

        <LocationSelector
          label="Location"
          selectedLocation={selectedLocation}
          onLocationChange={(location) => setSelectedLocation(location)}
          availableLocations={availableLocations}
        />

        <View style={styles.deleteContainer}>
          <Button
            title="Delete Plan"
            onPress={handleDelete}
            variant="secondary"
            style={styles.deleteButton}
            textStyle={styles.deleteButtonText}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#000000',
    marginTop: 16,
    marginBottom: 24,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F2F2F7',
  },
  loadingText: {
    fontSize: 16,
    color: '#8E8E93',
  },
  statusContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
  },
  statusOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statusButton: {
    width: '48%',
    marginVertical: 4,
  },
  deleteContainer: {
    marginTop: 32,
    borderTopWidth: 1,
    borderTopColor: '#E5E5EA',
    paddingTop: 24,
  },
  deleteButton: {
    backgroundColor: '#FFF2F2',
    borderWidth: 1,
    borderColor: '#FF3B30',
  },
  deleteButtonText: {
    color: '#FF3B30',
  },
});
