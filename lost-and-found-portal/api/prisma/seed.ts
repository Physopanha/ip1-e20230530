import { PrismaClient, Role, TicketStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // 1. Seed Users
  const student = await prisma.user.upsert({
    where: { studentId: 'e20230530' },
    update: {},
    create: {
      studentId: 'e20230530',
      fullName: 'Sopanha Phy',
      email: 'sopanha@itc.edu.kh',
      telephone: '012345678',
      passwordHash: 'hashed_password_placeholder',
      role: Role.STUDENT,
    },
  });

  const staff = await prisma.user.upsert({
    where: { studentId: 'staff001' },
    update: {},
    create: {
      studentId: 'staff001',
      fullName: 'SA Staff Member',
      email: 'staff@itc.edu.kh',
      telephone: '012999888',
      passwordHash: 'hashed_password_placeholder',
      role: Role.STAFF,
    },
  });

  const admin = await prisma.user.upsert({
    where: { studentId: 'admin001' },
    update: {},
    create: {
      studentId: 'admin001',
      fullName: 'Portal Admin',
      email: 'admin@itc.edu.kh',
      passwordHash: 'hashed_password_placeholder',
      role: Role.ADMIN,
    },
  });

  // 2. Seed Categories
  const electronics = await prisma.category.upsert({
    where: { name: 'Electronic' },
    update: {},
    create: { name: 'Electronic', isActive: true },
  });

  const personal = await prisma.category.upsert({
    where: { name: 'Personal Items' },
    update: {},
    create: { name: 'Personal Items', isActive: true },
  });

  const school = await prisma.category.upsert({
    where: { name: 'School Property' },
    update: {},
    create: { name: 'School Property', isActive: true },
  });

  // 3. Seed Sample Tickets
  const ticket1 = await prisma.ticket.create({
    data: {
      title: 'Black Wireless Earbuds',
      description: 'Left in Building A, Room 204 after OS lecture.',
      status: TicketStatus.LOST,
      lastSeen: 'Building A - Room 204',
      userId: student.id,
      categoryId: electronics.id,
    },
  });

  await prisma.ticket.create({
    data: {
      title: 'Blue Water Bottle',
      description: 'Found near the main library entrance.',
      status: TicketStatus.FOUND,
      lastSeen: 'Main Library',
      userId: staff.id,
      categoryId: personal.id,
    },
  });

  // 4. Seed Sample Comments
  await prisma.comment.createMany({
    data: [
      {
        content: 'It has a small scratch on the charging case.',
        isInternal: false,
        ticketId: ticket1.id,
        userId: student.id,
      },
      {
        content: 'Checked bin #4, matching earbuds found. Waiting for ID check.',
        isInternal: true,
        ticketId: ticket1.id,
        userId: staff.id,
      },
    ],
  });

  console.log('Database seeded successfully:', {
    users: [student.studentId, staff.studentId, admin.studentId],
    categories: [electronics.name, personal.name, school.name],
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });