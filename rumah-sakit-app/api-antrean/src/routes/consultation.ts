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

// POST /api/consultation  — Pasien buat konsultasi baru
router.post('/', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const { doctorId, symptom, type = 'CHAT' } = req.body;

    const patient = await prisma.patient.findUnique({ where: { userId } });
    if (!patient) return res.status(404).json({ error: 'Profil pasien tidak ditemukan' });

    // Cari dokter — jika doctorId tidak diberikan / tidak valid, gunakan dokter pertama yang tersedia
    let doctor;
    if (doctorId) {
      doctor = await prisma.doctor.findUnique({ where: { id: doctorId } });
    }
    if (!doctor) {
      doctor = await prisma.doctor.findFirst({ where: { isAvailable: true } });
    }
    if (!doctor) return res.status(404).json({ error: 'Tidak ada dokter yang tersedia' });

    const consultation = await prisma.consultation.create({
      data: {
        patientId: patient.id,
        doctorId: doctor.id,
        symptom,
        type,
        status: 'WAITING',
      },
      include: { doctor: true, patient: true }
    });

    res.status(201).json({ message: 'Konsultasi berhasil dibuat', consultation });
  } catch (error) {
    console.error('Create consultation error:', error);
    res.status(500).json({ error: 'Gagal membuat konsultasi' });
  }
});

// Alias lama /create → sama dengan POST /
router.post('/create', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const { doctorId, symptom, type = 'CHAT' } = req.body;

    const patient = await prisma.patient.findUnique({ where: { userId } });
    if (!patient) return res.status(404).json({ error: 'Profil pasien tidak ditemukan' });

    let doctor;
    if (doctorId) {
      doctor = await prisma.doctor.findUnique({ where: { id: doctorId } });
    }
    if (!doctor) {
      doctor = await prisma.doctor.findFirst({ where: { isAvailable: true } });
    }
    if (!doctor) return res.status(404).json({ error: 'Tidak ada dokter yang tersedia' });

    const consultation = await prisma.consultation.create({
      data: { patientId: patient.id, doctorId: doctor.id, symptom, type, status: 'WAITING' },
      include: { doctor: true, patient: true }
    });

    res.status(201).json({ message: 'Konsultasi berhasil dibuat', consultation });
  } catch (error) {
    console.error('Create consultation error:', error);
    res.status(500).json({ error: 'Gagal membuat konsultasi' });
  }
});

// GET /api/consultation — Daftar konsultasi sesuai role
router.get('/', authenticateToken, async (req: any, res: any) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    let consultations: any[] = [];

    if (userRole === 'PATIENT') {
      const patient = await prisma.patient.findUnique({ where: { userId } });
      if (patient) {
        consultations = await prisma.consultation.findMany({
          where: { patientId: patient.id },
          include: { doctor: true, payment: true },
          orderBy: { createdAt: 'desc' }
        });
      }
    } else if (userRole === 'DOCTOR') {
      const doctor = await prisma.doctor.findUnique({ where: { userId } });
      if (doctor) {
        consultations = await prisma.consultation.findMany({
          where: { doctorId: doctor.id },
          include: { patient: true, payment: true },
          orderBy: { createdAt: 'desc' }
        });
      }
    } else if (userRole === 'ADMIN') {
      consultations = await prisma.consultation.findMany({
        include: { patient: true, doctor: true, payment: true },
        orderBy: { createdAt: 'desc' }
      });
    }

    res.json({ consultations });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Gagal mendapatkan data konsultasi' });
  }
});

// GET /api/consultation/:id — Detail konsultasi
router.get('/:id', authenticateToken, async (req: any, res: any) => {
  try {
    const consultation = await prisma.consultation.findUnique({
      where: { id: req.params.id },
      include: { patient: true, doctor: true, payment: true }
    });
    if (!consultation) return res.status(404).json({ error: 'Konsultasi tidak ditemukan' });
    res.json(consultation);
  } catch (error) {
    res.status(500).json({ error: 'Gagal mengambil detail konsultasi' });
  }
});

// PUT /api/consultation/:id/status — Update status (Dokter/Admin)
router.put('/:id/status', authenticateToken, async (req: any, res: any) => {
  try {
    const { status, diagnosis } = req.body;
    const updated = await prisma.consultation.update({
      where: { id: req.params.id },
      data: {
        status,
        ...(diagnosis && { diagnosis })
      }
    });
    res.json({ message: 'Status berhasil diupdate', consultation: updated });
  } catch (error) {
    res.status(500).json({ error: 'Gagal update status' });
  }
});

export default router;
