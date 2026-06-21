import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../App';

const cap = (s = '') => s.charAt(0).toUpperCase() + s.slice(1);

const ROLE_COLOR = { admin: '#ef4444', teacher: '#f59e0b', student: '#22c55e' };

export default function HomeScreen() {
  const { user, signOut } = useAuth();
  const nav = useNavigation();

  const handleLogout = () => {
    Alert.alert('Cerrar sesión', '¿Seguro que querés salir?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Salir', style: 'destructive', onPress: signOut },
    ]);
  };

  const canSeeUsers = user?.role === 'admin' || user?.role === 'teacher';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Bienvenida */}
      <View style={styles.welcomeCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.greeting}>¡Hola, {user?.name?.split(' ')[0] || 'Bienvenido'}!</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>
        <View style={[styles.rolePill, { backgroundColor: ROLE_COLOR[user?.role] || '#6b7280' }]}>
          <Text style={styles.roleText}>{cap(user?.role)}</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Acceso rápido</Text>

      <TouchableOpacity style={[styles.card, styles.cardBlue]} onPress={() => nav.navigate('Materias')} activeOpacity={0.8}>
        <Text style={styles.cardIcon}>📚</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>Materias</Text>
          <Text style={styles.cardDesc}>
            {user?.role === 'student' ? 'Ver materias e inscribirte' : 'Gestionar materias'}
          </Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>

      {canSeeUsers && (
        <TouchableOpacity style={[styles.card, styles.cardNavy]} onPress={() => nav.navigate('Usuarios')} activeOpacity={0.8}>
          <Text style={styles.cardIcon}>👥</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Usuarios</Text>
            <Text style={styles.cardDesc}>Gestionar usuarios de la plataforma</Text>
          </View>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity style={[styles.card, styles.cardRed]} onPress={handleLogout} activeOpacity={0.8}>
        <Text style={styles.cardIcon}>🚪</Text>
        <View style={{ flex: 1 }}>
          <Text style={[styles.cardTitle, { color: '#dc2626' }]}>Cerrar Sesión</Text>
          <Text style={styles.cardDesc}>Salir de tu cuenta</Text>
        </View>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f4f8' },
  content:   { padding: 16, paddingBottom: 32 },

  welcomeCard: {
    backgroundColor: '#0A1A2F',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  greeting: { color: '#fff', fontSize: 22, fontWeight: '800' },
  email:    { color: 'rgba(255,255,255,0.55)', fontSize: 13, marginTop: 2 },
  rolePill: { borderRadius: 20, paddingHorizontal: 12, paddingVertical: 5 },
  roleText: { color: '#fff', fontSize: 12, fontWeight: '700' },

  sectionTitle: { fontSize: 13, fontWeight: '700', color: '#6b7280', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 12 },

  card: {
    borderRadius: 14,
    padding: 18,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  cardBlue:  { backgroundColor: '#eff6ff', borderLeftWidth: 4, borderLeftColor: '#2563eb' },
  cardNavy:  { backgroundColor: '#f8faff', borderLeftWidth: 4, borderLeftColor: '#0A1A2F' },
  cardRed:   { backgroundColor: '#fff5f5', borderLeftWidth: 4, borderLeftColor: '#ef4444' },
  cardIcon:  { fontSize: 30 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#111827', marginBottom: 2 },
  cardDesc:  { fontSize: 13, color: '#6b7280' },
  arrow:     { fontSize: 22, color: '#9ca3af', fontWeight: '300' },
});
