import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// Get all general services and MCU packages
router.get('/services', async (req, res) => {
  try {
    const services = await prisma.service.findMany();
    res.json(services);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch services' });
  }
});

// Get all specialties
router.get('/specialties', async (req, res) => {
  try {
    const specialties = await prisma.specialty.findMany();
    res.json(specialties);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch specialties' });
  }
});

// Get all articles/promos
router.get('/articles', async (req, res) => {
  try {
    const articles = await prisma.article.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(articles);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch articles' });
  }
});

// Get all products
router.get('/products', async (req, res) => {
  try {
    const products = await prisma.product.findMany();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Get lab results by patient ID (using user token in real app, but simplified here)
router.get('/lab-results/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    const results = await prisma.labResult.findMany({
      where: { patientId },
      orderBy: { date: 'desc' }
    });
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch lab results' });
  }
});

// Get all doctors
router.get('/doctors', async (req, res) => {
  try {
    const doctors = await prisma.doctor.findMany({
      where: { isAvailable: true },
      select: {
        id: true,
        fullName: true,
        specialty: true,
        consultationFee: true,
        sip: true,
      }
    });
    res.json(doctors);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch doctors' });
  }
});

export default router;
