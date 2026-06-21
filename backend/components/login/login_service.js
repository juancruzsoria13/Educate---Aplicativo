import User from '../users/user_model.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export class LoginService {
  async login(data) {
    try {
      // 1. Validar que email y password estén presentes
      if (!data.email || !data.password) {
        throw new Error('El email y la contraseña son requeridos');
      }

      // 2. Buscar usuario por email
      const user = await User.findOne({ email: data.email.toLowerCase().trim() });

      // 3. Verificar que el usuario existe
      // Usar mensaje genérico para no revelar si el email existe o no
      if (!user) {
        throw new Error('Usuario o contraseña incorrectos');
      }

      // 3.5. Verificar que el usuario tiene una contraseña válida
      if (!user.password) {
        throw new Error('Usuario o contraseña incorrectos');
      }

      // 4. Comparar contraseña
      // Verificar si la contraseña almacenada está hasheada (bcrypt hashes empiezan con $2)
      const isPasswordHashed = user.password && user.password.startsWith('$2');
      
      let isPasswordValid = false;
      
      if (isPasswordHashed) {
        // Si está hasheada, usar bcrypt.compare()
        isPasswordValid = await bcrypt.compare(data.password, user.password);
      } else {
        // Si está en texto plano (migración pendiente), comparar directamente
        // ⚠️ ADVERTENCIA: Esto es temporal para usuarios existentes
        isPasswordValid = data.password === user.password;
        
        // Opcional: Auto-hashear la contraseña si la validación es exitosa
        if (isPasswordValid) {
          const saltRounds = 10;
          user.password = await bcrypt.hash(data.password, saltRounds);
          await user.save();
          console.log(`✅ Contraseña auto-hasheada para usuario: ${user.email}`);
        }
      }
      
      if (!isPasswordValid) {
        throw new Error('Usuario o contraseña incorrectos');
      }

      // 5. Si todo es correcto, generar token JWT
      const jwtSecret = process.env.JWT_SECRET || 'mi-clave-secreta-jwt';
      
      const tokenPayload = {
        userId: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role
      };

      const token = jwt.sign(tokenPayload, jwtSecret, { expiresIn: '24h' });

      // 6. Retornar token y datos del usuario (sin contraseña)
      return {
        success: true,
        token: token,
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role
        }
      };
    } catch (error) {
      // Re-lanzar el error para que el controlador lo maneje
      throw error;
    }
  }
}

