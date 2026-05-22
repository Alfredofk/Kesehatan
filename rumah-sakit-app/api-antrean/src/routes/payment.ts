import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import jwtAuth from 'jsonwebtoken';
const midtransClient = require('midtrans-client');

const router = Router();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'rahasia';

// Setup Midtrans Core API (Gunakan dummy key untuk simulasi)
let coreApi = new midtransClient.CoreApi({
  isProduction: false,
  serverKey: process.env.MIDTRANS_SERVER_KEY || 'SB-Mid-server-dummy12345',
  clientKey: process.env.MIDTRANS_CLIENT_KEY || 'SB-Mid-client-dummy12345'
});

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

router.post('/checkout', authenticateToken, async (req: any, res: any) => {
  try {
    const { amount, method, consultationId } = req.body;
    
    // Create or update payment record
    const payment = await prisma.payment.upsert({
      where: { consultationId: consultationId || 'dummy' },
      update: {
        amount: amount || 150000,
        status: 'PENDING',
        method: method || 'VA_BCA'
      },
      create: {
        consultationId: consultationId || 'dummy',
        amount: amount || 150000,
        status: 'PENDING',
        method: method || 'VA_BCA'
      }
    });

    // Simulasi respons Midtrans
    // Di sistem asli, kita akan panggil `coreApi.charge(parameters)`
    // Untuk prototipe MVP tanpa auth key asli, kita simulasikan Virtual Account Midtrans
    const virtualAccount = '8800' + Math.floor(10000000 + Math.random() * 90000000).toString();

    res.json({ 
      message: 'Checkout berhasil', 
      paymentId: payment.id,
      virtualAccount,
      amount: payment.amount,
      status: 'Menunggu Pembayaran'
    });
  } catch (error) {
    res.status(500).json({ error: 'Gagal membuat tagihan via Midtrans' });
  }
});

router.post('/simulate-pay', authenticateToken, async (req: any, res: any) => {
  try {
    const { paymentId } = req.body;
    const payment = await prisma.payment.update({
      where: { id: paymentId },
      data: { status: 'PAID' }
    });
    res.json({ message: 'Pembayaran berhasil dikonfirmasi', payment });
  } catch (error) {
    res.status(500).json({ error: 'Gagal mengkonfirmasi pembayaran' });
  }
});

export default router;
