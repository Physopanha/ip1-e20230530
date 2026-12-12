import { PrismaClient, Role, TicketStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('password123', 10);

  // 1. Seed Users
  const student = await prisma.user.upsert({
    where: { studentId: 'e20230530' },
    update: {},
    create: {
      studentId: 'e20230530',
      fullName: 'Sopanha Phy',
      email: 'e20230530@itc.edu.kh',
      telephone: '012345678',
      passwordHash,
      role: Role.REQUESTER,
    },
  });

  const agent = await prisma.user.upsert({
    where: { studentId: 'staff001' },
    update: {},
    create: {
      studentId: 'staff001',
      fullName: 'SA Staff Member',
      email: 'staff001@itc.edu.kh',
      telephone: '012999888',
      passwordHash,
      role: Role.AGENT,
    },
  });

  await prisma.user.upsert({
    where: { studentId: 'admin001' },
    update: {},
    create: {
      studentId: 'admin001',
      fullName: 'Portal Admin',
      email: 'admin001@itc.edu.kh',
      passwordHash,
      role: Role.ADMIN,
    },
  });

  // 2. Seed Categories
  const electronics = await prisma.category.upsert({
    where: { name: 'Electronic' },
    update: {},
    create: { name: 'Electronic' },
  });

  const personal = await prisma.category.upsert({
    where: { name: 'Personal Items' },
    update: {},
    create: { name: 'Personal Items' },
  });

  await prisma.category.upsert({
    where: { name: 'School Property' },
    update: {},
    create: { name: 'School Property' },
  });

  // 3. Seed Tags
  const urgentTag = await prisma.tag.upsert({
    where: { name: 'Urgent' },
    update: {},
    create: { name: 'Urgent' },
  });

  const buildingATag = await prisma.tag.upsert({
    where: { name: 'Building A' },
    update: {},
    create: { name: 'Building A' },
  });

  // 4. Seed Sample Tickets (only if none exist)
  const existingTickets = await prisma.ticket.count();
  if (existingTickets === 0) {
    const ticket1 = await prisma.ticket.create({
      data: {
        title: 'Black Wallet',
        description: 'Lost near the library entrance.',
        status: TicketStatus.FOUND,
        lastSeen: 'Library Entrance',
        requesterId: student.id,
        categoryId: personal.id,
        tags: {
          create: [{ tagId: urgentTag.id }],
        },
      },
    });

    const ticket2 = await prisma.ticket.create({
      data: {
        title: 'Black Wireless Earbuds',
        description: 'Left in Building A, Room 204 after OS lecture.',
        status: TicketStatus.LOST,
        lastSeen: 'Building A - Room 204',
        requesterId: student.id,
        categoryId: electronics.id,
        tags: {
          create: [{ tagId: buildingATag.id }],
        },
      },
    });

    // 5. Seed Initial Activity Logs
    await prisma.activityLog.createMany({
      data: [
        {
          userId: student.id,
          action: 'CREATE',
          entityType: 'TICKET',
          entityId: ticket1.id,
          newValue: { title: ticket1.title, status: ticket1.status },
        },
        {
          userId: agent.id,
          action: 'STATUS_CHANGE',
          entityType: 'TICKET',
          entityId: ticket1.id,
          oldValue: { status: 'LOST' },
          newValue: { status: 'FOUND' },
        },
        {
          userId: student.id,
          action: 'CREATE',
          entityType: 'TICKET',
          entityId: ticket2.id,
          newValue: { title: ticket2.title, status: ticket2.status },
        },
      ],
    });
  }

  console.log('Seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });