import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import jwtAuth from 'jsonwebtoken';

const router = Router();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'rahasia';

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

router.get('/:consultationId', authenticateToken, async (req: any, res: any) => {
  try {
    const { consultationId } = req.params;
    const messages = await prisma.chatMessage.findMany({
      where: { consultationId },
      orderBy: { createdAt: 'asc' }
    });
    res.json({ messages });
  } catch (error) {
    res.status(500).json({ error: 'Gagal mendapatkan pesan' });
  }
});

router.post('/', authenticateToken, async (req: any, res: any) => {
  try {
    const { consultationId, text } = req.body;
    const message = await prisma.chatMessage.create({
      data: {
        consultationId,
        senderId: req.user.id,
        text
      }
    });
    
    // Simulasi Push Notification Expo
    const { Expo } = require('expo-server-sdk');
    let expo = new Expo();
    // Secara ideal, kita mengambil `expoPushToken` pengguna dari DB, 
    // namun untuk MVP, kita hanya mencetak log sukses (karena token dari frontend diperlukan).
    console.log(`[EXPO PUSH NOTIFICATION] Mempersiapkan pengiriman notifikasi untuk pesan baru di konsultasi ${consultationId}...`);
    
    res.status(201).json({ message });
  } catch (error) {
    res.status(500).json({ error: 'Gagal mengirim pesan' });
  }
});

export default router;
