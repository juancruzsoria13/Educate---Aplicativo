import { LoginService } from './login_service.js';

const loginService = new LoginService();

export const login = async (req, res) => {
  try {
    const result = await loginService.login(req.body);
    res.status(200).json(result);
  } catch (error) {
    // Determinar el código de estado apropiado
    let statusCode = 401;
    
    if (error.message === 'El email y la contraseña son requeridos') {
      statusCode = 400;
    }
    
    res.status(statusCode).json({
      success: false,
      message: error.message
    });
  }
};

