   export const saveToken = (token) => {
     localStorage.setItem('token', token);
     // Disparar evento personalizado para notificar cambios
     window.dispatchEvent(new Event('tokenChanged'));
   };

   export const getToken = () => {
     return localStorage.getItem('token');
   };

   export const removeToken = () => {
     localStorage.removeItem('token');
     // Disparar evento personalizado para notificar cambios
     window.dispatchEvent(new Event('tokenChanged'));
   };

   // Función para decodificar el token JWT y obtener la información del usuario
   export const getUserFromToken = () => {
     const token = getToken();
     if (!token) {
       return null;
     }
     
     try {
       // Los JWT tienen formato: header.payload.signature
       const parts = token.split('.');
       if (parts.length !== 3) {
         return null;
       }
       
       // Decodificar el payload (segunda parte)
       const payload = JSON.parse(atob(parts[1]));
       return {
         userId: payload.userId,
         email: payload.email,
         name: payload.name,
         role: payload.role
       };
     } catch (error) {
       console.error('Error al decodificar el token:', error);
       return null;
     }
   };