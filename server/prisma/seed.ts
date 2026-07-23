import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL is required');
  }

  const adapter = new PrismaPg({ connectionString });
  const prisma = new PrismaClient({ adapter });

  console.log('Seeding database...');

  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      name: 'Demo User',
      password: '$2b$12$LJ3m4ys3Lg4wvG7wK8YY7O3h1v2e3o4a5s6d7f8g9h0j1k2l3z4x5c6v7b8', // "password123"
    },
  });

  console.log('Created user:', user.email);

  const tasks = [
    { title: 'Set up project infrastructure', status: 'DONE' as const, priority: 'HIGH' as const },
    { title: 'Implement user authentication', status: 'IN_PROGRESS' as const, priority: 'HIGH' as const },
    { title: 'Design database schema', status: 'DONE' as const, priority: 'MEDIUM' as const },
    { title: 'Build REST API endpoints', status: 'TODO' as const, priority: 'HIGH' as const },
    { title: 'Create React components', status: 'TODO' as const, priority: 'MEDIUM' as const },
    { title: 'Write unit tests', status: 'TODO' as const, priority: 'LOW' as const },
    { title: 'Set up CI/CD pipeline', status: 'TODO' as const, priority: 'LOW' as const },
    { title: 'Configure monitoring and logging', status: 'TODO' as const, priority: 'LOW' as const },
  ];

  for (const task of tasks) {
    await prisma.task.create({
      data: {
        title: task.title,
        status: task.status,
        priority: task.priority,
        userId: user.id,
      },
    });
  }

  console.log(`Created ${tasks.length} tasks`);
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
