const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser'); // 1. Importamos cookie-parser
require('dotenv').config();

const authRoutes = require('./routes/auth');

const app = express();

// Middlewares
app.use(cors({
  origin: 'http://localhost:5173', // 2. IMPORTANTE: Ajusta este puerto al de tu frontend (Vite suele ser 5173)
  credentials: true // 3. Permitimos el envío de cookies
}));
app.use(express.json());
app.use(cookieParser()); // 4. Usamos el middleware para leer cookies

// Rutas
app.use('/api/auth', authRoutes);

// Ruta protegida de ejemplo
app.get('/api/protected', authenticateToken, (req, res) => {
  res.json({ 
    message: 'Acceso concedido a contenido protegido',
    user: req.user,
    timestamp: new Date().toISOString()
  });
});

// Middleware de autenticación ACTUALIZADO
function authenticateToken(req, res, next) {
  // 5. YA NO leemos el header Authorization
  // const authHeader = req.headers['authorization'];
  // const token = authHeader && authHeader.split(' ')[1];

  // 6. AHORA leemos el token directamente de la cookie
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ error: 'Token no proporcionado' });
  }

  const jwt = require('jsonwebtoken');
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token inválido o expirado' });
    }
    req.user = user;
    next();
  });
}

// Ruta de bienvenida
app.get('/', (req, res) => {
  res.json({ 
    message: '🔐 API de Autenticación (Modo Cookies)',
    endpoints: {
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      profile: 'GET /api/auth/me (requiere cookie)',
      protected: 'GET /api/protected (requiere cookie)'
    }
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
  console.log(`📚 Documentación: http://localhost:${PORT}`);
});