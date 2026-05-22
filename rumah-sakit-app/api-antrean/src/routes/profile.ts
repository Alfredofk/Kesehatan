import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import jwtAuth from 'jsonwebtoken';

const router = Router();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'rahasia';

// Middleware untuk memverifikasi token
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Token tidak tersedia' });

  jwtAuth.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(403).json({ error: 'Token tidak valid' });
    req.user = user;
    next();
  });
};

// Get Profil
router.get('/', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    let profile = null;

    if (userRole === 'PATIENT') {
      profile = await prisma.user.findUnique({
        where: { id: userId },
        include: { patient: true },
      });
    } else if (userRole === 'DOCTOR') {
      profile = await prisma.user.findUnique({
        where: { id: userId },
        include: { doctor: true },
      });
    } else {
      profile = await prisma.user.findUnique({ where: { id: userId } });
    }

    if (!profile) {
      return res.status(404).json({ error: 'Profil tidak ditemukan' });
    }

    res.json({ profile });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Gagal mengambil profil' });
  }
});

export default router;
