import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import Input from '../common/Input';
import { Tag } from '../../types';
import { validateTagName } from '../../utils/validation';

interface TagSelectorProps {
  selectedTags: Tag[];
  onTagsChange: (tags: Tag[]) => void;
  availableTags?: Tag[];
  label?: string;
}

export default function TagSelector({
  selectedTags,
  onTagsChange,
  availableTags = [],
  label = 'Tags',
}: TagSelectorProps) {
  const [newTagName, setNewTagName] = useState('');
  const [error, setError] = useState('');

  const predefinedColors = [
    '#FF5733', // Red
    '#33A1FF', // Blue
    '#33FF57', // Green
    '#FF33A8', // Pink
    '#FFA133', // Orange
    '#9B33FF', // Purple
    '#FFD433', // Yellow
    '#33FFF0', // Cyan
  ];

  const handleAddTag = () => {
    if (!newTagName.trim()) {
      return;
    }

    const validation = validateTagName(newTagName);
    if (!validation.isValid) {
      setError(validation.errors[0]);
      return;
    }

    // Check if tag already exists
    if (selectedTags.some(tag => tag.name.toLowerCase() === newTagName.toLowerCase())) {
      setError('Tag already added');
      return;
    }

    const newTag: Tag = {
      id: Date.now().toString(),
      name: newTagName,
      color: predefinedColors[selectedTags.length % predefinedColors.length],
      createdAt: new Date().toISOString(),
    };

    onTagsChange([...selectedTags, newTag]);
    setNewTagName('');
    setError('');
  };

  const handleRemoveTag = (tagId: string) => {
    onTagsChange(selectedTags.filter(tag => tag.id !== tagId));
  };

  const renderTag = ({ item }: { item: Tag }) => (
    <TouchableOpacity
      style={[styles.tag, { backgroundColor: item.color }]}
      onPress={() => handleRemoveTag(item.id)}
    >
      <Text style={styles.tagText}>{item.name}</Text>
      <Text style={styles.tagRemoveText}>×</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.inputRow}>
        <Input
          value={newTagName}
          onChangeText={(text) => {
            setNewTagName(text);
            if (error) setError('');
          }}
          placeholder="Enter tag name and press Done"
          style={styles.tagInput}
          error={error}
          returnKeyType="done"
          onSubmitEditing={handleAddTag}
        />
      </View>

      {selectedTags.length > 0 && (
        <View style={styles.selectedTagsContainer}>
          <FlatList
            data={selectedTags}
            renderItem={renderTag}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
          />
        </View>
      )}

      {availableTags.length > 0 && (
        <View style={styles.availableTagsContainer}>
          <Text style={styles.availableTagsTitle}>Available Tags</Text>
          <FlatList
            data={availableTags}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.availableTag, { backgroundColor: item.color }]}
                onPress={() => {
                  if (!selectedTags.some(tag => tag.id === item.id)) {
                    onTagsChange([...selectedTags, item]);
                  }
                }}
              >
                <Text style={styles.availableTagText}>{item.name}</Text>
              </TouchableOpacity>
            )}
            keyExtractor={(item) => item.id}
            horizontal
            showsHorizontalScrollIndicator={false}
          />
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
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  tagInput: {
    flex: 1,
    marginBottom: 16,
  },
  selectedTagsContainer: {
    marginTop: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  tagText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  tagRemoveText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 6,
  },
  availableTagsContainer: {
    marginTop: 16,
  },
  availableTagsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#8E8E93',
  },
  availableTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
  },
  availableTagText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
});
