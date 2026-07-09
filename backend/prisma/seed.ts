import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.quiz.create({
    data: {
      title: 'General Knowledge Sampler',
      questions: {
        create: [
          {
            type: 'boolean',
            text: 'The Earth is flat.',
            order: 0,
            correctAnswer: 'false',
          },
          {
            type: 'input',
            text: 'What is the capital of France?',
            order: 1,
            correctAnswer: 'Paris',
          },
          {
            type: 'checkbox',
            text: 'Which of these are programming languages?',
            order: 2,
            options: JSON.stringify(['TypeScript', 'HTML', 'Python', 'CSS']),
            correctOptions: JSON.stringify(['TypeScript', 'Python']),
          },
        ],
      },
    },
  });

  console.log('Seed data created.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
