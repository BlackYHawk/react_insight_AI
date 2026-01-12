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
import analyticsService from '../services/AnalyticsService';
import planService from '../services/PlanService';
import { validatePlanContent, validateTimeRange } from '../utils/validation';

export default function CreatePlanScreen({ navigation, route }: any) {
  const [content, setContent] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    analyticsService.trackScreen('CreatePlan');

    // Check if voice data was passed from VoiceInputScreen
    if (route.params?.voiceData) {
      const { voiceData } = route.params;
      setContent(voiceData.content || '');
      setStartTime(voiceData.startTime || '');
      setEndTime(voiceData.endTime || '');
    }
  }, [route.params]);

  const handleSave = async () => {
    // Validate inputs
    const contentValidation = validatePlanContent(content);
    const timeValidation = validateTimeRange(startTime, endTime);

    const newErrors: {[key: string]: string} = {};

    if (!contentValidation.isValid) {
      newErrors.content = contentValidation.errors[0];
    }

    if (!timeValidation.isValid) {
      newErrors.startTime = timeValidation.errors[0];
      if (timeValidation.errors.length > 1) {
        newErrors.endTime = timeValidation.errors[1];
      }
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setSaving(true);

    try {
      const inputMethod = route.params?.voiceData ? 'voice' : 'text';
      await planService.createPlan({
        content,
        startTime,
        endTime,
      });

      analyticsService.trackPlanCreated(inputMethod);

      Alert.alert(
        'Success',
        'Plan created successfully!',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      analyticsService.trackError('plan_creation', 'Failed to create plan');
      Alert.alert(
        'Error',
        'Failed to create plan. Please try again.',
        [{ text: 'OK' }]
      );
      console.error('Failed to create plan:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <Input
          label="Plan Content"
          value={content}
          onChangeText={setContent}
          placeholder="What do you need to do?"
          multiline
          numberOfLines={4}
          error={errors.content}
        />

        <Input
          label="Start Time"
          value={startTime}
          onChangeText={setStartTime}
          placeholder="2025-12-27 09:00"
          keyboardType="default"
          error={errors.startTime}
        />

        <Input
          label="End Time"
          value={endTime}
          onChangeText={setEndTime}
          placeholder="2025-12-27 10:00"
          keyboardType="default"
          error={errors.endTime}
        />

        <View style={styles.voiceButtonContainer}>
          <Button
            title="🎤 Use Voice Input"
            onPress={() => {
              analyticsService.trackButtonClick('voice_input_button', 'CreatePlan');
              navigation.navigate('VoiceInput');
            }}
            variant="secondary"
            style={styles.voiceButton}
          />
        </View>

        <View style={styles.buttonContainer}>
          <Button
            title="Cancel"
            onPress={() => navigation.goBack()}
            variant="secondary"
            style={styles.button}
          />
          <Button
            title={saving ? 'Saving...' : 'Save Plan'}
            onPress={handleSave}
            disabled={saving}
            style={styles.button}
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
  voiceButtonContainer: {
    marginTop: 16,
    marginBottom: 8,
  },
  voiceButton: {
    backgroundColor: '#E3F2FD',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  button: {
    flex: 1,
    marginHorizontal: 8,
  },
});
