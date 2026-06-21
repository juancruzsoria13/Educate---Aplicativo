import { Platform } from 'react-native';

/**
 * IP de tu máquina en la red local.
 * Para encontrarla: en Windows ejecuta "ipconfig" en la terminal y buscá tu IPv4.
 * Ejemplo: 192.168.1.100
 *
 * - Emulador Android:  usa 10.0.2.2 (alias automático al host)
 * - Dispositivo físico / iOS Simulator: usa tu IP local
 */
const LOCAL_IP = '192.168.1.40'; // <-- CAMBIÁ ESTO POR TU IP

// true solo si usás el EMULADOR de Android (AVD). En teléfono físico dejalo en false.
const ANDROID_EMULATOR = false;

export const API_BASE_URL =
  Platform.OS === 'android' && ANDROID_EMULATOR
    ? 'http://10.0.2.2:3001/api'     // Emulador Android (AVD)
    : `http://${LOCAL_IP}:3001/api`; // Teléfono físico (Android/iOS) o simulador iOS
