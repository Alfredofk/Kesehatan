import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Database with Real Master Data...');

  // 1. Seed Services
  const services = [
    { title: 'Pemeriksaan Lab', icon: 'L', description: 'Cek darah lengkap, urin, dll.', type: 'GENERAL', price: 150000 },
    { title: 'Radiologi', icon: 'R', description: 'X-Ray, MRI, CT-Scan.', type: 'GENERAL', price: 500000 },
    { title: 'Gawat Darurat (IGD)', icon: 'I', description: 'Panggil ambulans 24 Jam.', type: 'GENERAL', price: 0 },
    { title: 'Vaksinasi', icon: 'V', description: 'Jadwal imunisasi & vaksin flu.', type: 'GENERAL', price: 200000 },
    { title: 'Layanan Homecare', icon: 'H', description: 'Perawat datang ke rumah.', type: 'GENERAL', price: 350000 },
    { title: 'Info Kesehatan', icon: 'K', description: 'Artikel edukasi medis terkini.', type: 'GENERAL', price: 0 },
    { title: 'Informasi Rumah Sakit', icon: 'S', description: 'Profil, fasilitas, asuransi.', type: 'GENERAL', price: 0 },
    // MCU Packages
    { title: 'Paket Skrining Stroke', icon: 'S', description: 'Pemeriksaan aliran darah otak.', type: 'MCU', price: 1250000 },
    { title: 'Paket MCU Jantung Sehat', icon: 'J', description: 'EKG, Treadmill, Echo.', type: 'MCU', price: 1500000 },
    { title: 'Paket MCU Pranikah', icon: 'P', description: 'Cek TORCH, Golongan Darah.', type: 'MCU', price: 850000 },
  ];

  for (const svc of services) {
    await prisma.service.create({ data: svc });
  }

  // 2. Seed Specialties
  const specialties = [
    { name: 'Jantung & Pembuluh Darah', icon: 'J' },
    { name: 'Saraf & Bedah Saraf', icon: 'S' },
    { name: 'Penyakit Dalam (Internis)', icon: 'P' },
    { name: 'Onkologi (Kanker)', icon: 'O' },
    { name: 'Anak (Pediatri)', icon: 'A' },
    { name: 'Kandungan (Obgyn)', icon: 'K' },
    { name: 'Bedah Tulang (Ortopedi)', icon: 'B' },
    { name: 'Gizi Klinik', icon: 'G' },
  ];

  for (const spec of specialties) {
    await prisma.specialty.create({ data: spec });
  }

  // 3. Seed Articles
  const articles = [
    { title: 'Waspada Gejala Stroke di Usia Muda', content: 'Kenali tanda-tandanya...', category: 'Kesehatan' },
    { title: 'Promo MCU Diskon 20% Bulan Ini', content: 'Dapatkan diskon khusus...', category: 'Promo' },
    { title: 'Pentingnya Vaksinasi Influenza', content: 'Lindungi keluarga Anda...', category: 'Kesehatan' },
  ];

  for (const art of articles) {
    await prisma.article.create({ data: art });
  }

  // 4. Seed Products
  const products = [
    { name: 'Paracetamol 500mg', description: 'Obat pereda nyeri dan demam', price: 15000, stock: 150, category: 'Obat Bebas' },
    { name: 'Vitamin C 1000mg', description: 'Menjaga daya tahan tubuh', price: 45000, stock: 200, category: 'Vitamin' },
    { name: 'Amoxicillin 500mg', description: 'Antibiotik (Harus dengan resep)', price: 35000, stock: 50, category: 'Resep Dokter' },
    { name: 'Masker Medis 3-Ply', description: 'Isi 50 pcs', price: 25000, stock: 300, category: 'Alkes' },
  ];

  for (const prod of products) {
    await prisma.product.create({ data: prod });
  }

  // 5. Seed Lab Results for first patient
  const patient = await prisma.patient.findFirst();
  if (patient) {
    await prisma.labResult.createMany({
      data: [
        { patientId: patient.id, title: 'Hasil Tes Darah Lengkap (CBC)', date: new Date('2026-05-12'), hospital: 'RS Pusat Medika', status: 'Normal' },
        { patientId: patient.id, title: 'Rontgen Toraks (Dada)', date: new Date('2026-01-05'), hospital: 'Klinik Utama', status: 'Perlu Perhatian' }
      ]
    });
  }

  console.log('Database Seeding Completed Successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
