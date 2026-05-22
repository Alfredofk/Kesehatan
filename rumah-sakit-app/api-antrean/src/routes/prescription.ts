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

router.post('/', authenticateToken, async (req: any, res: any) => {
  if (req.user.role !== 'DOCTOR') return res.status(403).json({ error: 'Hanya dokter yang dapat membuat resep' });
  
  try {
    const { consultationId, pharmacyId, items } = req.body;
    
    // items shape: [{ medicineName, dosage, quantity, instructions }]
    const prescription = await prisma.prescription.create({
      data: {
        consultationId,
        pharmacyId,
        items: {
          create: items
        },
        delivery: {
          create: { status: 'FINDING_DRIVER' }
        }
      },
      include: { items: true, delivery: true }
    });
    
    res.status(201).json({ message: 'Resep berhasil dibuat', prescription });
  } catch (error) {
    res.status(500).json({ error: 'Gagal membuat resep' });
  }
});

router.get('/:id', authenticateToken, async (req: any, res: any) => {
  try {
    const { id } = req.params;
    const prescription = await prisma.prescription.findUnique({
      where: { id },
      include: { items: true, delivery: true, pharmacy: true }
    });
    if (!prescription) return res.status(404).json({ error: 'Resep tidak ditemukan' });
    res.json({ prescription });
  } catch (error) {
    res.status(500).json({ error: 'Gagal mendapatkan resep' });
  }
});

export default router;
