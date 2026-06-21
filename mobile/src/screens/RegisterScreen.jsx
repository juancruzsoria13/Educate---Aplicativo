import React, { useState } from 'react';
import {
  View, Text, Image, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { registerUser } from '../services/userServices';

const ROLES = [
  { value: 'student', label: 'Estudiante' },
  { value: 'teacher', label: 'Profesor' },
];

export default function RegisterScreen() {
  const navigation = useNavigation();
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'student', studentId: '', department: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');

  const set = (key) => (value) => setForm((prev) => ({ ...prev, [key]: value }));

  const validate = () => {
    if (!form.name.trim())  return 'El nombre es requerido';
    if (!form.email.trim()) return 'El email es requerido';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return 'Email inválido';
    if (!form.password)     return 'La contraseña es requerida';
    if (form.password.length < 6) return 'La contraseña debe tener al menos 6 caracteres';
    if (form.role === 'student' && !form.studentId.trim()) return 'El legajo es requerido para estudiantes';
    if (form.role === 'teacher' && !form.department.trim()) return 'El departamento es requerido para profesores';
    return '';
  };

  const handleRegister = async () => {
    const msg = validate();
    if (msg) { setError(msg); return; }

    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        role: form.role,
      };
      if (form.role === 'student') payload.studentId = form.studentId.trim();
      else if (form.role === 'teacher') payload.department = form.department.trim();

      await registerUser(payload);
      setSuccess('¡Cuenta creada! Ya podés iniciar sesión.');
      setTimeout(() => navigation.navigate('Login'), 1200);
    } catch (err) {
      setError(err.message || 'Error al crear la cuenta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.inner} keyboardShouldPersistTaps="handled">
        {/* Branding */}
        <View style={styles.brand}>
          <Image source={require('../../assets/logo.png')} style={styles.logo} resizeMode="contain" />
          <Text style={styles.brandName}>Educate</Text>
          <Text style={styles.brandSub}>APRENDIZAJE PERSONALIZADO CON IA</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Crear cuenta</Text>
          <Text style={styles.cardSub}>Completá el formulario para registrarte</Text>

          <TextInput
            style={styles.input}
            placeholder="Nombre"
            placeholderTextColor="#9ca3af"
            value={form.name}
            onChangeText={set('name')}
            autoCapitalize="words"
          />
          <TextInput
            style={styles.input}
            placeholder="Email"
            placeholderTextColor="#9ca3af"
            value={form.email}
            onChangeText={set('email')}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
          />
          <TextInput
            style={styles.input}
            placeholder="Contraseña"
            placeholderTextColor="#9ca3af"
            value={form.password}
            onChangeText={set('password')}
            secureTextEntry
            autoComplete="off"
          />

          {/* Selector de rol */}
          <Text style={styles.label}>Rol</Text>
          <View style={styles.roleRow}>
            {ROLES.map((r) => {
              const active = form.role === r.value;
              return (
                <TouchableOpacity
                  key={r.value}
                  style={[styles.roleBtn, active && styles.roleBtnActive]}
                  onPress={() => set('role')(r.value)}
                  activeOpacity={0.85}
                >
                  <Text style={[styles.roleText, active && styles.roleTextActive]}>{r.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {form.role === 'student' && (
            <TextInput
              style={styles.input}
              placeholder="Legajo (Student ID)"
              placeholderTextColor="#9ca3af"
              value={form.studentId}
              onChangeText={set('studentId')}
              autoCapitalize="none"
            />
          )}
          {form.role === 'teacher' && (
            <TextInput
              style={styles.input}
              placeholder="Departamento"
              placeholderTextColor="#9ca3af"
              value={form.department}
              onChangeText={set('department')}
            />
          )}

          {!!error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
          {!!success && (
            <View style={styles.successBox}>
              <Text style={styles.successText}>{success}</Text>
            </View>
          )}

          <TouchableOpacity style={styles.btn} onPress={handleRegister} disabled={loading} activeOpacity={0.85}>
            {loading
              ? <ActivityIndicator color="#fff" />
              : <Text style={styles.btnText}>Crear cuenta</Text>}
          </TouchableOpacity>

          <TouchableOpacity style={styles.linkWrap} onPress={() => navigation.navigate('Login')} activeOpacity={0.7}>
            <Text style={styles.link}>¿Ya tenés cuenta? Iniciá sesión</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A1A2F' },
  inner:     { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },

  brand:     { alignItems: 'center', marginBottom: 28 },
  logo:      { width: 100, height: 100, marginBottom: 8 },
  brandName: { color: '#fff', fontSize: 44, fontWeight: '800', letterSpacing: 3 },
  brandSub:  { color: '#3b82f6', fontSize: 11, letterSpacing: 2, marginTop: 6 },

  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 28,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 10,
  },
  cardTitle: { fontSize: 22, fontWeight: '700', color: '#0A1A2F', marginBottom: 4, textAlign: 'center' },
  cardSub:   { fontSize: 13, color: '#6b7280', marginBottom: 20, textAlign: 'center' },

  input: {
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    fontSize: 15,
    color: '#111827',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },

  label: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 8, marginTop: 2 },
  roleRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  roleBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 10, alignItems: 'center',
    backgroundColor: '#f3f4f6', borderWidth: 1, borderColor: '#e5e7eb',
  },
  roleBtnActive: { backgroundColor: '#2563eb', borderColor: '#2563eb' },
  roleText: { color: '#374151', fontSize: 14, fontWeight: '600' },
  roleTextActive: { color: '#fff' },

  errorBox: { backgroundColor: '#fff0f0', borderRadius: 8, padding: 10, marginBottom: 12, borderWidth: 1, borderColor: '#fca5a5' },
  errorText: { color: '#ef4444', fontSize: 13, textAlign: 'center' },
  successBox: { backgroundColor: '#f0fdf4', borderRadius: 8, padding: 10, marginBottom: 12, borderWidth: 1, borderColor: '#86efac' },
  successText: { color: '#16a34a', fontSize: 13, textAlign: 'center' },

  btn:     { backgroundColor: '#2563eb', borderRadius: 12, padding: 15, alignItems: 'center', marginTop: 4 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },

  linkWrap: { marginTop: 18, alignItems: 'center' },
  link:     { color: '#2563eb', fontSize: 14, fontWeight: '600' },
});
