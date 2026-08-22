import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { isTomorrow, addDays } from 'date-fns';
import { useTaskStore } from '../store/taskStore';
import { TaskCard } from '../components/TaskCard';
import { AddTaskModal } from '../components/AddTaskModal';

export const TomorrowScreen = () => {
  const [modalVisible, setModalVisible] = useState(false);
  const { tasks, isLoading, addTask, toggleTaskCompletion, deleteTask } = useTaskStore();

  const tomorrowDate = addDays(new Date(), 1);

  const tomorrowTasks = tasks
    .filter((task) => {
      try {
        return isTomorrow(new Date(task.time));
      } catch {
        return false;
      }
    })
    .sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.dateSubtitle}>Advance Planning</Text>
          <Text style={styles.title}>Tomorrow's Plan</Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="add" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {isLoading && tasks.length === 0 ? (
        <ActivityIndicator size="large" color="#059669" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={tomorrowTasks}
          keyExtractor={(item) => item._id}
          renderItem={({ item }) => (
            <TaskCard
              task={item}
              onToggle={toggleTaskCompletion}
              onDelete={deleteTask}
            />
          )}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={48} color="#9CA3AF" />
              <Text style={styles.emptyText}>Nothing scheduled for tomorrow.</Text>
              <Text style={styles.emptySubText}>Get ahead by planning today!</Text>
            </View>
          }
        />
      )}

      <AddTaskModal
        visible={modalVisible}
        targetDate={tomorrowDate}
        onClose={() => setModalVisible(false)}
        onAdd={addTask}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
  },
  dateSubtitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#059669',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0F172A',
  },
  addButton: {
    backgroundColor: '#059669',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    maxWidth: 700,
    width: '100%',
    alignSelf: 'center',
  },
  emptyState: {
    alignItems: 'center',
    marginTop: 80,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4B5563',
    marginTop: 12,
  },
  emptySubText: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
  },
});
