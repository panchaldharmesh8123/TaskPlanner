import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';

// Only load native DateTimePicker on iOS/Android
let DateTimePicker: any = null;
if (Platform.OS !== 'web') {
  try {
    DateTimePicker = require('@react-native-community/datetimepicker').default;
  } catch (e) {
    console.warn('DateTimePicker native module not loaded:', e);
  }
}

interface AddTaskModalProps {
  visible: boolean;
  targetDate: Date;
  onClose: () => void;
  onAdd: (task: { title: string; subTasks: string[]; time: string }) => void;
}

export const AddTaskModal: React.FC<AddTaskModalProps> = ({
  visible,
  targetDate,
  onClose,
  onAdd,
}) => {
  const [title, setTitle] = useState('');
  const [subTasks, setSubTasks] = useState<string[]>([]);
  const [newSubTask, setNewSubTask] = useState('');
  const [selectedTime, setSelectedTime] = useState<Date>(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [webTimeString, setWebTimeString] = useState('09:00');

  const handleAddSubTask = () => {
    if (newSubTask.trim()) {
      setSubTasks([...subTasks, newSubTask.trim()]);
      setNewSubTask('');
    }
  };

  const handleRemoveSubTask = (index: number) => {
    setSubTasks(subTasks.filter((_, i) => i !== index));
  };

  const handleTimeChange = (event: any, date?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (date) {
      setSelectedTime(date);
    }
  };

  const handleSubmit = () => {
    if (!title.trim()) return;

    const finalDateTime = new Date(targetDate);

    if (Platform.OS === 'web') {
      const parts = webTimeString.split(':');
      const hours = parseInt(parts[0], 10) || 9;
      const minutes = parseInt(parts[1], 10) || 0;
      finalDateTime.setHours(hours, minutes, 0, 0);
    } else {
      finalDateTime.setHours(selectedTime.getHours(), selectedTime.getMinutes(), 0, 0);
    }

    onAdd({
      title: title.trim(),
      subTasks,
      time: finalDateTime.toISOString(),
    });

    setTitle('');
    setSubTasks([]);
    setNewSubTask('');
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Plan New Task</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
            <Text style={styles.label}>What to do? (Task Title)</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Complete Quarterly Budget Report"
              placeholderTextColor="#9CA3AF"
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.label}>Scheduled Time</Text>
            {Platform.OS === 'web' ? (
              <TextInput
                style={styles.input}
                value={webTimeString}
                onChangeText={setWebTimeString}
                placeholder="HH:MM (24-hour format, e.g. 14:30)"
                placeholderTextColor="#9CA3AF"
              />
            ) : (
              <>
                <TouchableOpacity
                  style={styles.timeSelector}
                  onPress={() => setShowTimePicker(true)}
                >
                  <Ionicons name="time-outline" size={20} color="#4F46E5" />
                  <Text style={styles.timeSelectorText}>
                    {format(selectedTime, 'hh:mm a')}
                  </Text>
                </TouchableOpacity>

                {showTimePicker && DateTimePicker && (
                  <DateTimePicker
                    value={selectedTime}
                    mode="time"
                    is24Hour={false}
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={handleTimeChange}
                  />
                )}
              </>
            )}

            <Text style={styles.label}>How to do it? (Actionable Sub-tasks)</Text>
            <View style={styles.subTaskInputRow}>
              <TextInput
                style={[styles.input, { flex: 1, marginBottom: 0 }]}
                placeholder="e.g. Export CSV from Stripe"
                placeholderTextColor="#9CA3AF"
                value={newSubTask}
                onChangeText={setNewSubTask}
                onSubmitEditing={handleAddSubTask}
              />
              <TouchableOpacity style={styles.addStepButton} onPress={handleAddSubTask}>
                <Ionicons name="add" size={22} color="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {subTasks.map((step, idx) => (
              <View key={idx} style={styles.addedStepItem}>
                <Text style={styles.addedStepText}>{`${idx + 1}. ${step}`}</Text>
                <TouchableOpacity onPress={() => handleRemoveSubTask(idx)}>
                  <Ionicons name="close-circle" size={18} color="#EF4444" />
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>

          <TouchableOpacity
            style={[styles.submitButton, !title.trim() && styles.disabledButton]}
            disabled={!title.trim()}
            onPress={handleSubmit}
          >
            <Text style={styles.submitButtonText}>Schedule Task (15m Reminder)</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  container: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '85%',
    maxWidth: 600,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  form: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    color: '#111827',
    marginBottom: 8,
    backgroundColor: '#FFFFFF',
  },
  timeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 12,
    backgroundColor: '#F9FAFB',
    marginBottom: 8,
  },
  timeSelectorText: {
    marginLeft: 8,
    fontSize: 15,
    fontWeight: '500',
    color: '#111827',
  },
  subTaskInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  addStepButton: {
    backgroundColor: '#4F46E5',
    borderRadius: 10,
    padding: 12,
    marginLeft: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addedStepItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    marginTop: 6,
  },
  addedStepText: {
    fontSize: 13,
    color: '#374151',
    flex: 1,
  },
  submitButton: {
    backgroundColor: '#4F46E5',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#A5B4FC',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
