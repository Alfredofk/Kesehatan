import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const doctorsData = [
    {
      phone: '0812345678',
      fullName: 'Dr. John Doe, Sp.JP',
      specialty: 'Jantung & Pembuluh Darah',
      consultationFee: 150000,
    },
    {
      phone: '0811122233',
      fullName: 'Dr. Sarah Clarasia, Sp.A',
      specialty: 'Anak (Pediatri)',
      consultationFee: 120000,
    },
    {
      phone: '0844455566',
      fullName: 'Dr. Ahmad Hidayat, Sp.PD',
      specialty: 'Penyakit Dalam (Internis)',
      consultationFee: 140000,
    },
    {
      phone: '0877788899',
      fullName: 'Dr. Lisa Indah, Sp.S',
      specialty: 'Saraf & Bedah Saraf',
      consultationFee: 160000,
    }
  ];

  const rawPassword = 'password123';
  const hashedPassword = await bcrypt.hash(rawPassword, 10);

  for (const doc of doctorsData) {
    let user = await prisma.user.findUnique({ where: { phone: doc.phone } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          phone: doc.phone,
          password: hashedPassword,
          role: 'DOCTOR',
          doctor: {
            create: {
              fullName: doc.fullName,
              specialty: doc.specialty,
              consultationFee: doc.consultationFee,
              isAvailable: true
            }
          }
        }
      });
      console.log(`✅ Dokter ${doc.fullName} berhasil dibuat!`);
    } else {
      console.log(`✅ Dokter ${doc.fullName} sudah tersedia.`);
    }
  }

  console.log(`
  Silakan Login ke Portal Dokter dengan kredensial berikut:
  Nomor Telepon : 0812345678 (atau 0811122233, 0844455566, 0877788899)
  Kata Sandi    : ${rawPassword}
  `);
}

main()
  .catch((e) => {
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
