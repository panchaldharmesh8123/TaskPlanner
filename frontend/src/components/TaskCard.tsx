import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Task } from '../types/task';
import { format } from 'date-fns';

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onToggle, onDelete }) => {
  const [expanded, setExpanded] = useState(false);
  
  let formattedTime = 'No time set';
  try {
    formattedTime = format(new Date(task.time), 'hh:mm a');
  } catch (e) {
    formattedTime = String(task.time);
  }

  return (
    <View style={[styles.card, task.isCompleted && styles.completedCard]}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => onToggle(task._id)} style={styles.checkbox}>
          <Ionicons
            name={task.isCompleted ? 'checkmark-circle' : 'ellipse-outline'}
            size={24}
            color={task.isCompleted ? '#10B981' : '#6B7280'}
          />
        </TouchableOpacity>

        <View style={styles.titleContainer}>
          <Text style={[styles.title, task.isCompleted && styles.completedText]}>
            {task.title}
          </Text>
          <View style={styles.timeBadge}>
            <Ionicons name="time-outline" size={14} color="#4F46E5" />
            <Text style={styles.timeText}>{formattedTime}</Text>
          </View>
        </View>

        <TouchableOpacity onPress={() => onDelete(task._id)} style={styles.iconButton}>
          <Ionicons name="trash-outline" size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>

      {task.subTasks && task.subTasks.length > 0 && (
        <View style={styles.subTaskSection}>
          <TouchableOpacity
            style={styles.expandRow}
            onPress={() => setExpanded((prev) => !prev)}
            activeOpacity={0.7}
          >
            <Text style={styles.subTaskHeader}>
              How to do it ({task.subTasks.length} steps)
            </Text>
            <Ionicons
              name={expanded ? 'chevron-up' : 'chevron-down'}
              size={16}
              color="#6B7280"
            />
          </TouchableOpacity>

          {expanded && (
            <View style={styles.subTaskList}>
              {task.subTasks.map((step, index) => (
                <View key={index} style={styles.stepItem}>
                  <Text style={styles.stepNumber}>{index + 1}.</Text>
                  <Text style={styles.stepText}>{step}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  completedCard: {
    backgroundColor: '#F9FAFB',
    opacity: 0.7,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    marginRight: 12,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#9CA3AF',
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  timeText: {
    fontSize: 12,
    color: '#4F46E5',
    fontWeight: '500',
    marginLeft: 4,
  },
  iconButton: {
    padding: 6,
  },
  subTaskSection: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 8,
  },
  expandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  subTaskHeader: {
    fontSize: 13,
    fontWeight: '500',
    color: '#4B5563',
  },
  subTaskList: {
    marginTop: 8,
    paddingLeft: 4,
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  stepNumber: {
    fontSize: 13,
    fontWeight: '600',
    color: '#6366F1',
    marginRight: 6,
  },
  stepText: {
    fontSize: 13,
    color: '#374151',
    flex: 1,
  },
});
