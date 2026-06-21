import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
//import authRoutes from './components/auth/routes.js';
import userRoutes from './components/users/routes.js';
import subjectRoutes from './components/subjects/routes.js';
import loginRoutes from './components/login/routes.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/api', loginRoutes);
// Resultado final: POST /api/login llega a loginController.login

// Conectar a MongoDB
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/educate';

mongoose.connect(MONGODB_URI)
    .then(() => console.log('✅ Conectado a MongoDB'))
    .catch(err => console.error('❌ Error conectando a MongoDB:', err));

// Rutas
//app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/subjects', subjectRoutes);

// Ruta de prueba
app.get('/', (req, res) => {
    res.json({ 
        message: '🚀 API de la Plataforma Educativa funcionando!',
        endpoints: {
            login: 'POST /api/login',
            users: '/api/users',
            subjects: '/api/subjects'
        }
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});