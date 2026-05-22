import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Mulai proses seeding...');

  // 1. Buat Admin
  const hashedAdminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { phone: '08111111111' },
    update: {},
    create: {
      phone: '08111111111',
      password: hashedAdminPassword,
      role: 'ADMIN',
    },
  });
  console.log('Admin dibuat:', admin.phone);

  // 2. Buat Dokter Dummy
  const hashedDoctorPassword = await bcrypt.hash('dokter123', 10);
  const doctor = await prisma.user.upsert({
    where: { phone: '08222222222' },
    update: {},
    create: {
      phone: '08222222222',
      password: hashedDoctorPassword,
      role: 'DOCTOR',
      doctor: {
        create: {
          fullName: 'dr. Andi Kurniawan, Sp.PD',
          specialty: 'Penyakit Dalam',
          sip: 'SIP.123.456.789',
          str: 'STR.987.654.321',
          consultationFee: 150000,
        },
      },
    },
  });
  console.log('Dokter dibuat:', doctor.phone);

  // 3. Buat Pasien Dummy
  const hashedPatientPassword = await bcrypt.hash('pasien123', 10);
  const patient = await prisma.user.upsert({
    where: { phone: '08333333333' },
    update: {},
    create: {
      phone: '08333333333',
      password: hashedPatientPassword,
      role: 'PATIENT',
      patient: {
        create: {
          fullName: 'Budi Santoso',
          gender: 'Laki-laki',
          allergies: 'Debu',
        },
      },
    },
  });
  console.log('Pasien dibuat:', patient.phone);

  // 4. Buat Antrean / Konsultasi Dummy
  const doctorProfile = await prisma.doctor.findUnique({ where: { userId: doctor.id } });
  const patientProfile = await prisma.patient.findUnique({ where: { userId: patient.id } });
  
  if (doctorProfile && patientProfile) {
    const consultationExists = await prisma.consultation.findFirst({ where: { patientId: patientProfile.id } });
    if (!consultationExists) {
      const cons = await prisma.consultation.create({
        data: {
          patientId: patientProfile.id,
          doctorId: doctorProfile.id,
          symptom: 'Demam tinggi 3 hari',
          status: 'WAITING',
          type: 'CHAT',
          payment: {
            create: {
              amount: 150000,
              status: 'PAID',
            }
          }
        }
      });
      console.log('Antrean konsultasi dummy dibuat!');

      // Buat Apotek Dummy
      const pharmacy = await prisma.pharmacy.create({
        data: {
          name: 'Apotek Sehat Selalu',
          address: 'Jl. Merdeka No. 12',
          phone: '021-999999'
        }
      });

      // Buat Resep Dummy
      await prisma.prescription.create({
        data: {
          consultationId: cons.id,
          pharmacyId: pharmacy.id,
          status: 'PROCESSING',
          items: {
            create: [
              { medicineName: 'Paracetamol 500mg', dosage: '3x1', quantity: 10, instructions: 'Sesudah makan' }
            ]
          },
          delivery: {
            create: {
              courierName: 'Go-Med Delivery',
              status: 'FINDING_DRIVER'
            }
          }
        }
      });
      console.log('Dummy Resep, Apotek, dan Kurir berhasil dibuat!');
    }
  }

  console.log('Seeding selesai!');
}

main()
  .catch((e) => {
    console.error(e);
    // @ts-ignore
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
