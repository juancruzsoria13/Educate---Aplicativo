import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, Modal,
  TextInput, ScrollView, Alert, ActivityIndicator, RefreshControl,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '../../App';
import { getSubjects, createSubject, updateSubject, deleteSubject, enrollStudent } from '../services/subjectServices';
import { getUsers } from '../services/userServices';

const DAYS = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const EMPTY_FORM = { name: '', code: '', description: '', teacher: '', scheduleDay: '', scheduleStart: '', scheduleEnd: '' };

export default function SubjectsScreen() {
  const { user } = useAuth();
  const isStudent     = user?.role === 'student';
  const canManage     = user?.role === 'admin' || user?.role === 'teacher';
  const canDelete     = user?.role === 'admin';

  const [subjects,  setSubjects]  = useState([]);
  const [teachers,  setTeachers]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [refreshing,setRefreshing]= useState(false);
  const [enrolling, setEnrolling] = useState({});

  // Modals
  const [formModal,     setFormModal]     = useState(false);
  const [editMode,      setEditMode]      = useState(false);
  const [selectedSub,   setSelectedSub]   = useState(null);
  const [form,          setForm]          = useState(EMPTY_FORM);
  const [saving,        setSaving]        = useState(false);
  const [studentsModal, setStudentsModal] = useState(false);

  const loadData = useCallback(async () => {
    try {
      // Las materias las puede ver cualquier usuario autenticado (incluido el estudiante).
      const subRes = await getSubjects();
      setSubjects(subRes.data || []);

      // La lista de profesores solo la necesita el formulario de crear/editar,
      // y el endpoint /users está restringido a admin/profesor. Para estudiantes
      // no se pide (evita el error 403 que bloqueaba la pantalla).
      if (canManage) {
        const userRes = await getUsers();
        setTeachers((userRes.data || []).filter(u => u.role === 'teacher'));
      }
    } catch (e) {
      Alert.alert('Error', e.message || 'No se pudieron cargar los datos');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [canManage]);

  useEffect(() => { loadData(); }, [loadData]);

  const isEnrolled = (sub) => sub.students?.some(s => s._id === user?.userId);

  const handleEnroll = async (sub) => {
    setEnrolling(prev => ({ ...prev, [sub._id]: true }));
    try {
      await enrollStudent(sub._id, user.userId);
      await loadData();
      Alert.alert('✅ Inscripción exitosa', `Te inscribiste en ${sub.name}`);
    } catch (e) {
      Alert.alert('Error', e.message || 'Error al inscribirse');
    } finally {
      setEnrolling(prev => ({ ...prev, [sub._id]: false }));
    }
  };

  const openCreate = () => {
    setEditMode(false);
    setSelectedSub(null);
    setForm({ ...EMPTY_FORM, teacher: teachers[0]?._id || '' });
    setFormModal(true);
  };

  const openEdit = (sub) => {
    setEditMode(true);
    setSelectedSub(sub);
    setForm({
      name: sub.name || '',
      code: sub.code || '',
      description: sub.description || '',
      teacher: sub.teacher?._id || sub.teacher || '',
      scheduleDay:   sub.schedule?.day       || '',
      scheduleStart: sub.schedule?.startTime || '',
      scheduleEnd:   sub.schedule?.endTime   || '',
    });
    setFormModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.code.trim() || !form.description.trim() || !form.teacher) {
      Alert.alert('Campos requeridos', 'Completá nombre, código, descripción y profesor');
      return;
    }
    const parts = [form.scheduleDay, form.scheduleStart, form.scheduleEnd];
    if (parts.some(Boolean) && !parts.every(Boolean)) {
      Alert.alert('Horario incompleto', 'Completá todos los campos del horario o dejálos vacíos');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        description: form.description.trim(),
        teacher: form.teacher,
      };
      if (form.scheduleDay) {
        payload.schedule = { day: form.scheduleDay, startTime: form.scheduleStart, endTime: form.scheduleEnd };
      }
      if (editMode) {
        await updateSubject(selectedSub._id, payload);
      } else {
        await createSubject(payload);
      }
      setFormModal(false);
      await loadData();
    } catch (e) {
      Alert.alert('Error', e.message || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (sub) => {
    Alert.alert('Eliminar materia', `¿Eliminás "${sub.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar', style: 'destructive', onPress: async () => {
          try {
            await deleteSubject(sub._id);
            await loadData();
          } catch (e) {
            Alert.alert('Error', e.message);
          }
        },
      },
    ]);
  };

  const openStudents = (sub) => { setSelectedSub(sub); setStudentsModal(true); };

  const renderItem = ({ item: sub }) => {
    const enrolled = isEnrolled(sub);
    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={{ flex: 1 }}>
            <Text style={styles.subName}>{sub.name}</Text>
            <Text style={styles.subCode}>{sub.code}</Text>
          </View>
          {canManage && (
            <View style={{ flexDirection: 'row', gap: 6 }}>
              <TouchableOpacity style={styles.iconBtn} onPress={() => openEdit(sub)}>
                <Text style={styles.iconBtnText}>✏️</Text>
              </TouchableOpacity>
              {canDelete && (
                <TouchableOpacity style={[styles.iconBtn, { backgroundColor: '#fff0f0' }]} onPress={() => handleDelete(sub)}>
                  <Text style={styles.iconBtnText}>🗑️</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        <Text style={styles.subDesc}>{sub.description}</Text>

        {sub.schedule?.day && (
          <View style={styles.chip}>
            <Text style={styles.chipText}>📅 {sub.schedule.day} {sub.schedule.startTime}–{sub.schedule.endTime}</Text>
          </View>
        )}

        <View style={styles.cardFooter}>
          <Text style={styles.teacherText}>
            👨‍🏫 {sub.teacher?.name || 'Sin asignar'}
          </Text>

          {isStudent && (
            enrolled
              ? <View style={styles.enrolledBadge}><Text style={styles.enrolledText}>✓ Inscripto</Text></View>
              : (
                <TouchableOpacity
                  style={styles.enrollBtn}
                  onPress={() => handleEnroll(sub)}
                  disabled={!!enrolling[sub._id]}
                >
                  {enrolling[sub._id]
                    ? <ActivityIndicator size="small" color="#fff" />
                    : <Text style={styles.enrollBtnText}>Inscribirse</Text>}
                </TouchableOpacity>
              )
          )}

          {canManage && (
            <TouchableOpacity style={styles.studentsBtn} onPress={() => openStudents(sub)}>
              <Text style={styles.studentsBtnText}>👥 {sub.students?.length || 0} alumnos</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color="#2563eb" /></View>;

  return (
    <View style={{ flex: 1, backgroundColor: '#f0f4f8' }}>
      {canManage && (
        <TouchableOpacity style={styles.addBtn} onPress={openCreate}>
          <Text style={styles.addBtnText}>+ Agregar Materia</Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={subjects}
        keyExtractor={s => s._id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, paddingTop: canManage ? 8 : 16 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadData(); }} colors={['#2563eb']} />}
        ListEmptyComponent={<Text style={styles.emptyText}>No hay materias disponibles.</Text>}
      />

      {/* ── Modal Crear / Editar ── */}
      <Modal visible={formModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setFormModal(false)}>
              <Text style={styles.modalClose}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>{editMode ? 'Editar Materia' : 'Nueva Materia'}</Text>
            <TouchableOpacity onPress={handleSave} disabled={saving}>
              {saving ? <ActivityIndicator color="#2563eb" /> : <Text style={styles.modalSave}>Guardar</Text>}
            </TouchableOpacity>
          </View>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
            <Text style={styles.label}>Nombre *</Text>
            <TextInput style={styles.input} value={form.name} onChangeText={v => setForm(p => ({ ...p, name: v }))} placeholder="Nombre de la materia" />

            <Text style={styles.label}>Código *</Text>
            <TextInput style={styles.input} value={form.code} onChangeText={v => setForm(p => ({ ...p, code: v.toUpperCase() }))} placeholder="Ej: MAT101" autoCapitalize="characters" />

            <Text style={styles.label}>Descripción *</Text>
            <TextInput style={[styles.input, { height: 90, textAlignVertical: 'top' }]} value={form.description} onChangeText={v => setForm(p => ({ ...p, description: v }))} placeholder="Descripción de la materia" multiline />

            <Text style={styles.label}>Profesor *</Text>
            <View style={styles.pickerBox}>
              <Picker selectedValue={form.teacher} onValueChange={v => setForm(p => ({ ...p, teacher: v }))}>
                <Picker.Item label="Seleccionar profesor..." value="" />
                {teachers.map(t => <Picker.Item key={t._id} label={`${t.name} ${t.department ? `(${t.department})` : ''}`} value={t._id} />)}
              </Picker>
            </View>

            <Text style={styles.label}>Día (opcional)</Text>
            <View style={styles.pickerBox}>
              <Picker selectedValue={form.scheduleDay} onValueChange={v => setForm(p => v === '' ? { ...p, scheduleDay: '', scheduleStart: '', scheduleEnd: '' } : { ...p, scheduleDay: v })}>
                {DAYS.map(d => <Picker.Item key={d} label={d || 'Sin especificar'} value={d} />)}
              </Picker>
            </View>

            {form.scheduleDay !== '' && (
              <>
                <Text style={styles.label}>Hora inicio</Text>
                <TextInput style={styles.input} value={form.scheduleStart} onChangeText={v => setForm(p => ({ ...p, scheduleStart: v }))} placeholder="08:00" keyboardType="numbers-and-punctuation" />
                <Text style={styles.label}>Hora fin</Text>
                <TextInput style={styles.input} value={form.scheduleEnd} onChangeText={v => setForm(p => ({ ...p, scheduleEnd: v }))} placeholder="10:00" keyboardType="numbers-and-punctuation" />
              </>
            )}
          </ScrollView>
        </View>
      </Modal>

      {/* ── Modal Alumnos ── */}
      <Modal visible={studentsModal} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setStudentsModal(false)}>
              <Text style={styles.modalClose}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Alumnos — {selectedSub?.name}</Text>
            <View style={{ width: 40 }} />
          </View>
          <ScrollView contentContainerStyle={{ padding: 16 }}>
            {!selectedSub?.students?.length
              ? <Text style={styles.emptyText}>No hay alumnos inscriptos.</Text>
              : selectedSub.students.map((s, i) => (
                <View key={s._id} style={styles.studentItem}>
                  <Text style={styles.studentName}>{s.name}</Text>
                  <Text style={styles.studentInfo}>{s.email}{s.studentId ? ` · Legajo: ${s.studentId}` : ''}</Text>
                  {i < selectedSub.students.length - 1 && <View style={styles.divider} />}
                </View>
              ))
            }
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  center:   { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText:{ textAlign: 'center', color: '#9ca3af', marginTop: 40, fontSize: 15 },

  addBtn:     { backgroundColor: '#2563eb', margin: 16, marginBottom: 0, borderRadius: 12, padding: 14, alignItems: 'center' },
  addBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2563eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardHeader:  { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8 },
  subName:     { fontSize: 16, fontWeight: '700', color: '#0A1A2F' },
  subCode:     { fontSize: 11, fontWeight: '700', color: '#2563eb', letterSpacing: 1, marginTop: 2 },
  subDesc:     { fontSize: 13, color: '#6b7280', marginBottom: 10, lineHeight: 18 },
  chip:        { backgroundColor: '#f0fdf4', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start', marginBottom: 10, borderWidth: 1, borderColor: '#bbf7d0' },
  chipText:    { fontSize: 12, color: '#16a34a', fontWeight: '500' },
  cardFooter:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, borderTopWidth: 1, borderTopColor: '#f3f4f6' },
  teacherText: { fontSize: 13, color: '#374151', flex: 1 },
  enrollBtn:   { backgroundColor: '#2563eb', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 6 },
  enrollBtnText:{ color: '#fff', fontSize: 13, fontWeight: '700' },
  enrolledBadge:{ backgroundColor: '#eff6ff', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 5, borderWidth: 1, borderColor: '#bfdbfe' },
  enrolledText: { color: '#2563eb', fontSize: 13, fontWeight: '700' },
  studentsBtn:  { backgroundColor: '#f0f4f8', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 6 },
  studentsBtnText:{ color: '#374151', fontSize: 13, fontWeight: '600' },
  iconBtn:     { backgroundColor: '#eff6ff', borderRadius: 8, padding: 8 },
  iconBtnText: { fontSize: 16 },

  // Modal
  modalContainer: { flex: 1, backgroundColor: '#fff' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: '#f3f4f6', backgroundColor: '#0A1A2F' },
  modalClose:  { color: '#fff', fontSize: 18, padding: 4 },
  modalTitle:  { color: '#fff', fontSize: 17, fontWeight: '700', flex: 1, textAlign: 'center' },
  modalSave:   { color: '#3b82f6', fontSize: 16, fontWeight: '700' },
  label:       { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 6, marginTop: 12 },
  input:       { backgroundColor: '#f3f4f6', borderRadius: 10, padding: 12, fontSize: 15, color: '#111827', borderWidth: 1, borderColor: '#e5e7eb' },
  pickerBox:   { backgroundColor: '#f3f4f6', borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb', overflow: 'hidden' },

  studentItem: { marginBottom: 4 },
  studentName: { fontSize: 15, fontWeight: '600', color: '#111827' },
  studentInfo: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  divider:     { height: 1, backgroundColor: '#f3f4f6', marginVertical: 12 },
});
