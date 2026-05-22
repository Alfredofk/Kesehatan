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

// POST /api/pharmacy/order - Buat pesanan baru
router.post('/order', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const { items, total } = req.body;

    const order = await prisma.pharmacyOrder.create({
      data: {
        userId,
        items: JSON.stringify(items),
        total,
        status: 'PENDING'
      }
    });

    res.status(201).json({ message: 'Pesanan obat berhasil dibuat', order });
  } catch (error) {
    console.error('Create pharmacy order error:', error);
    res.status(500).json({ error: 'Gagal membuat pesanan obat' });
  }
});

// GET /api/pharmacy/orders - Ambil riwayat pesanan obat
router.get('/orders', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const orders = await prisma.pharmacyOrder.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' }
    });

    const parsedOrders = orders.map(order => ({
      ...order,
      items: JSON.parse(order.items)
    }));

    res.json({ orders: parsedOrders });
  } catch (error) {
    console.error('Fetch pharmacy orders error:', error);
    res.status(500).json({ error: 'Gagal mengambil riwayat pesanan' });
  }
});

export default router;
