import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Input from '../common/Input';
import Button from '../common/Button';
import { format, parseISO } from 'date-fns';

interface TimeRangePickerProps {
  startTime: string;
  endTime: string;
  onStartTimeChange: (time: string) => void;
  onEndTimeChange: (time: string) => void;
  label?: string;
}

export default function TimeRangePicker({
  startTime,
  endTime,
  onStartTimeChange,
  onEndTimeChange,
  label = 'Time Range',
}: TimeRangePickerProps) {
  const [showPresets, setShowPresets] = useState(false);

  const formatDate = (isoString: string) => {
    try {
      return format(parseISO(isoString), 'yyyy-MM-dd HH:mm');
    } catch {
      return isoString;
    }
  };

  const handlePresetSelect = (hours: number) => {
    const now = new Date();
    const start = new Date(now);
    const end = new Date(now);

    start.setHours(now.getHours(), 0, 0, 0);
    end.setHours(now.getHours() + hours, 0, 0, 0);

    onStartTimeChange(start.toISOString());
    onEndTimeChange(end.toISOString());
    setShowPresets(false);
  };

  const presetOptions = [
    { label: '30 minutes', hours: 0.5 },
    { label: '1 hour', hours: 1 },
    { label: '2 hours', hours: 2 },
    { label: '4 hours', hours: 4 },
    { label: '8 hours', hours: 8 },
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <Input
        label="Start Time"
        value={startTime ? formatDate(startTime) : ''}
        onChangeText={(text) => onStartTimeChange(text)}
        placeholder="2025-12-27 09:00"
      />

      <Input
        label="End Time"
        value={endTime ? formatDate(endTime) : ''}
        onChangeText={(text) => onEndTimeChange(text)}
        placeholder="2025-12-27 10:00"
      />

      <TouchableOpacity
        style={styles.presetButton}
        onPress={() => setShowPresets(!showPresets)}
      >
        <Text style={styles.presetButtonText}>
          {showPresets ? 'Hide Presets' : 'Show Time Presets'}
        </Text>
      </TouchableOpacity>

      {showPresets && (
        <View style={styles.presetsContainer}>
          <Text style={styles.presetsTitle}>Quick Select</Text>
          {presetOptions.map((preset) => (
            <TouchableOpacity
              key={preset.label}
              style={styles.presetOption}
              onPress={() => handlePresetSelect(preset.hours)}
            >
              <Text style={styles.presetOptionText}>{preset.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    color: '#000000',
  },
  presetButton: {
    paddingVertical: 8,
    marginTop: 8,
  },
  presetButtonText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
  presetsContainer: {
    marginTop: 12,
    padding: 12,
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
  },
  presetsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#000000',
  },
  presetOption: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    marginBottom: 6,
  },
  presetOptionText: {
    fontSize: 14,
    color: '#000000',
  },
});
