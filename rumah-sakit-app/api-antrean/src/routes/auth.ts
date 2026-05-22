import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

import jwtAuth from 'jsonwebtoken';

const router = Router();
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'rahasia';

// Register Pasien
router.post('/register', async (req, res) => {
  try {
    const { phone, email, password, fullName, dateOfBirth, gender, allergies, address } = req.body;

    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ phone }, { email: email || '' }] }
    });
    if (existingUser) {
      return res.status(400).json({ error: 'Nomor telepon atau email sudah terdaftar' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        phone,
        email,
        password: hashedPassword,
        role: 'PATIENT',
        patient: {
          create: {
            fullName,
            dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
            gender,
            allergies,
            address,
          },
        },
      },
      include: {
        patient: true,
      },
    });

    res.status(201).json({ message: 'Registrasi berhasil', user: { phone: user.phone, role: user.role, patient: user.patient } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Gagal melakukan registrasi' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { phone },
      include: {
        patient: true,
        doctor: true,
      }
    });
    if (!user) {
      return res.status(400).json({ error: 'Nomor telepon atau password salah' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ error: 'Nomor telepon atau password salah' });
    }

    const token = jwtAuth.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        id: user.id,
        phone: user.phone,
        email: user.email,
        role: user.role,
        patient: user.patient,
        doctor: user.doctor
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Gagal login' });
  }
});

// Google Login (Simulasi)
router.post('/google-login', async (req, res) => {
  try {
    const { email, fullName, googleId } = req.body;

    let user = await prisma.user.findUnique({
      where: { email },
      include: {
        patient: true,
        doctor: true,
      }
    });
    
    // Jika user belum ada, daftarkan secara otomatis
    if (!user) {
      const dummyPhone = `google_${Date.now()}`; // dummy phone
      const hashedPassword = await bcrypt.hash(googleId || 'google_secret', 10);
      user = await prisma.user.create({
        data: {
          phone: dummyPhone,
          email,
          password: hashedPassword,
          role: 'PATIENT',
          patient: {
            create: {
              fullName
            }
          }
        },
        include: {
          patient: true,
          doctor: true,
        }
      });
    }

    const token = jwtAuth.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        phone: user.phone,
        role: user.role,
        patient: user.patient,
        doctor: user.doctor
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Gagal Google Login' });
  }
});

// Update Profile
router.put('/update-profile', async (req, res) => {
  try {
    const { userId, fullName, phone, email, dateOfBirth } = req.body;
    
    // Update User (phone, email)
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { phone, email },
      include: { patient: true }
    });

    // Update Patient (fullName, dob)
    if (updatedUser.patient) {
      await prisma.patient.update({
        where: { id: updatedUser.patient.id },
        data: { fullName, dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined }
      });
    }

    const finalUser = await prisma.user.findUnique({
      where: { id: userId },
      include: { patient: true }
    });

    res.json({ user: finalUser, message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Update failed' });
  }
});

export default router;
