import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, Modal,
  TextInput, ScrollView, Alert, ActivityIndicator, RefreshControl, SectionList,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '../../App';
import { getUsers, createUser, updateUser, deleteUser } from '../services/userServices';

const cap = (s = '') => s.charAt(0).toUpperCase() + s.slice(1);
const EMPTY = { name: '', email: '', password: '', role: 'student', studentId: '', department: '' };
const ROLE_COLOR = { admin: '#4c1d95', teacher: '#1e3a8a', student: '#0A1A2F' };
const ROLE_BADGE = { admin: { bg: '#fef3ff', text: '#7c3aed' }, teacher: { bg: '#eff6ff', text: '#1d4ed8' }, student: { bg: '#f0fdf4', text: '#15803d' } };

export default function UsersScreen() {
  const { user } = useAuth();
  const isAdmin   = user?.role === 'admin';
  const isTeacher = user?.role === 'teacher';

  const [users,     setUsers]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [refreshing,setRefreshing]= useState(false);

  const [formModal, setFormModal] = useState(false);
  const [editMode,  setEditMode]  = useState(false);
  const [selected,  setSelected]  = useState(null);
  const [form,      setForm]      = useState(EMPTY);
  const [saving,    setSaving]    = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      const res = await getUsers();
      setUsers((res.data || []).filter(u => u._id));
    } catch (e) {
      Alert.alert('Error', e.message || 'No se pudieron cargar los usuarios');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  const canEdit = (u) => {
    if (isAdmin) return true;
    if (isTeacher) return u.role === 'student';
    return false;
  };

  const openCreate = () => {
    setEditMode(false);
    setSelected(null);
    setForm({ ...EMPTY, role: isTeacher ? 'student' : 'student' });
    setFormModal(true);
  };

  const openEdit = (u) => {
    setEditMode(true);
    setSelected(u);
    setForm({ name: u.name, email: u.email, password: '', role: u.role, studentId: u.studentId || '', department: u.department || '' });
    setFormModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.email.trim()) {
      Alert.alert('Campos requeridos', 'Completá nombre y email');
      return;
    }
    if (!editMode && !form.password) {
      Alert.alert('Contraseña requerida', 'Ingresá una contraseña');
      return;
    }
    if (form.role === 'student' && !form.studentId.trim()) {
      Alert.alert('Legajo requerido', 'Ingresá el legajo del estudiante');
      return;
    }
    if (form.role === 'teacher' && !form.department.trim()) {
      Alert.alert('Departamento requerido', 'Ingresá el departamento del profesor');
      return;
    }
    setSaving(true);
    try {
      const payload = { name: form.name.trim(), email: form.email.trim().toLowerCase() };
      if (!editMode || form.password) payload.password = form.password;
      if (isAdmin) payload.role = form.role;
      else payload.role = 'student';
      if (form.role === 'student') payload.studentId = form.studentId.trim();
      else if (form.role === 'teacher') payload.department = form.department.trim();

      if (editMode) {
        await updateUser(selected._id, payload);
      } else {
        await createUser(payload);
      }
      setFormModal(false);
      await loadUsers();
    } catch (e) {
      Alert.alert('Error', e.message || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (u) => {
    Alert.alert('Eliminar usuario', `¿Eliminás a "${u.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar', style: 'destructive', onPress: async () => {
          try { await deleteUser(u._id); await loadUsers(); }
          catch (e) { Alert.alert('Error', e.message); }
        },
      },
    ]);
  };

  const admins   = users.filter(u => u.role === 'admin');
  const teachers = users.filter(u => u.role === 'teacher');
  const students = users.filter(u => u.role === 'student');

  const sections = [
    ...(isAdmin && admins.length   ? [{ title: 'Administradores', data: admins,   color: ROLE_COLOR.admin   }] : []),
    ...(teachers.length             ? [{ title: 'Profesores',      data: teachers, color: ROLE_COLOR.teacher }] : []),
    ...(students.length             ? [{ title: 'Estudiantes',     data: students, color: ROLE_COLOR.student }] : []),
  ];

  const renderUser = ({ item: u }) => {
    const badge = ROLE_BADGE[u.role] || ROLE_BADGE.student;
    return (
      <View style={styles.userRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.userName}>{u.name}</Text>
          <Text style={styles.userEmail}>{u.email}</Text>
          {u.role === 'student' && u.studentId
            ? <Text style={styles.userExtra}>Legajo: {u.studentId}</Text>
            : u.role === 'teacher' && u.department
            ? <Text style={styles.userExtra}>{u.department}</Text>
            : null}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={[styles.roleBadge, { backgroundColor: badge.bg }]}>
            <Text style={[styles.roleBadgeText, { color: badge.text }]}>{cap(u.role)}</Text>
          </View>
          {canEdit(u) && (
            <>
              <TouchableOpacity style={styles.actionBtn} onPress={() => openEdit(u)}>
                <Text>✏️</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#fff0f0' }]} onPress={() => handleDelete(u)}>
                <Text>🗑️</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    );
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#2563eb" /></View>;

  return (
    <View style={{ flex: 1, backgroundColor: '#f0f4f8' }}>
      <TouchableOpacity style={styles.addBtn} onPress={openCreate}>
        <Text style={styles.addBtnText}>+ Agregar Usuario</Text>
      </TouchableOpacity>

      <SectionList
        sections={sections}
        keyExtractor={u => u._id}
        renderItem={renderUser}
        renderSectionHeader={({ section }) => (
          <View style={[styles.sectionHeader, { backgroundColor: section.color }]}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.sectionCount}>{section.data.length}</Text>
          </View>
        )}
        contentContainerStyle={{ padding: 16, paddingTop: 8, paddingBottom: 32 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadUsers(); }} colors={['#2563eb']} />}
        ListEmptyComponent={<Text style={styles.emptyText}>No hay usuarios para mostrar.</Text>}
        stickySectionHeadersEnabled={false}
      />

      {/* ── Modal Crear / Editar ── */}
      <Modal visible={formModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setFormModal(false)}>
              <Text style={styles.modalClose}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{editMode ? 'Editar Usuario' : 'Nuevo Usuario'}</Text>
            <TouchableOpacity onPress={handleSave} disabled={saving}>
              {saving ? <ActivityIndicator color="#3b82f6" /> : <Text style={styles.modalSave}>Guardar</Text>}
            </TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
            <Text style={styles.label}>Nombre *</Text>
            <TextInput style={styles.input} value={form.name} onChangeText={v => setForm(p => ({ ...p, name: v }))} placeholder="Nombre completo" autoComplete="off" />

            <Text style={styles.label}>Email *</Text>
            <TextInput style={styles.input} value={form.email} onChangeText={v => setForm(p => ({ ...p, email: v }))} placeholder="correo@ejemplo.com" keyboardType="email-address" autoCapitalize="none" autoComplete="off" />

            <Text style={styles.label}>{editMode ? 'Contraseña (vacío = sin cambios)' : 'Contraseña *'}</Text>
            <TextInput style={styles.input} value={form.password} onChangeText={v => setForm(p => ({ ...p, password: v }))} placeholder="Mínimo 6 caracteres" secureTextEntry autoComplete="off" />

            <Text style={styles.label}>Rol</Text>
            <View style={[styles.pickerBox, { opacity: isTeacher ? 0.5 : 1 }]}>
              <Picker
                selectedValue={form.role}
                onValueChange={v => !isTeacher && setForm(p => ({ ...p, role: v }))}
                enabled={isAdmin}
              >
                <Picker.Item label="Estudiante" value="student" />
                {isAdmin && <Picker.Item label="Profesor" value="teacher" />}
                {isAdmin && <Picker.Item label="Administrador" value="admin" />}
              </Picker>
            </View>
            {isTeacher && <Text style={styles.hint}>Los profesores solo pueden crear estudiantes</Text>}

            {form.role === 'student' && (
              <>
                <Text style={styles.label}>Legajo *</Text>
                <TextInput style={styles.input} value={form.studentId} onChangeText={v => setForm(p => ({ ...p, studentId: v }))} placeholder="Número de legajo" autoComplete="off" />
              </>
            )}
            {form.role === 'teacher' && (
              <>
                <Text style={styles.label}>Departamento *</Text>
                <TextInput style={styles.input} value={form.department} onChangeText={v => setForm(p => ({ ...p, department: v }))} placeholder="Ej: Informática" autoComplete="off" />
              </>
            )}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  center:     { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText:  { textAlign: 'center', color: '#9ca3af', marginTop: 40, fontSize: 15 },
  addBtn:     { backgroundColor: '#2563eb', margin: 16, marginBottom: 0, borderRadius: 12, padding: 14, alignItems: 'center' },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 10, padding: 12, marginTop: 16, marginBottom: 8 },
  sectionTitle:  { color: '#fff', fontWeight: '700', fontSize: 14, letterSpacing: 0.5 },
  sectionCount:  { color: 'rgba(255,255,255,0.7)', fontWeight: '700', fontSize: 13 },

  userRow: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  userName:    { fontSize: 15, fontWeight: '700', color: '#111827' },
  userEmail:   { fontSize: 13, color: '#6b7280', marginTop: 2 },
  userExtra:   { fontSize: 12, color: '#9ca3af', marginTop: 1 },
  roleBadge:   { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 3 },
  roleBadgeText:{ fontSize: 11, fontWeight: '700' },
  actionBtn:   { backgroundColor: '#eff6ff', borderRadius: 8, padding: 8 },

  modalContainer: { flex: 1, backgroundColor: '#fff' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: '#f3f4f6', backgroundColor: '#0A1A2F' },
  modalClose:  { color: '#fff', fontSize: 18, padding: 4 },
  modalTitle:  { color: '#fff', fontSize: 17, fontWeight: '700', flex: 1, textAlign: 'center' },
  modalSave:   { color: '#3b82f6', fontSize: 16, fontWeight: '700' },
  label:       { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6, marginTop: 14 },
  input:       { backgroundColor: '#f3f4f6', borderRadius: 10, padding: 12, fontSize: 15, color: '#111827', borderWidth: 1, borderColor: '#e5e7eb' },
  pickerBox:   { backgroundColor: '#f3f4f6', borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', overflow: 'hidden' },
  hint:        { fontSize: 12, color: '#9ca3af', marginTop: 4, fontStyle: 'italic' },
});
