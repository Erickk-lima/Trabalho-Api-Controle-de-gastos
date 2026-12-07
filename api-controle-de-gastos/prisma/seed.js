import "dotenv/config";
import bcrypt from "bcryptjs";
import prisma from "../src/lib/prisma.js";

const DEFAULT_CATEGORIES = [
  "Alimentação",
  "Transporte",
  "Moradia",
  "Lazer",
  "Saúde",
  "Educação",
];

async function main() {
  for (const name of DEFAULT_CATEGORIES) {
    await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }

  const categories = await prisma.category.findMany();
  const categoryMap = Object.fromEntries(
    categories.map((cat) => [cat.name, cat.id])
  );

  const hashedPassword = await bcrypt.hash("123456", 10);

  const testUser = await prisma.user.upsert({
    where: { email: "teste@email.com" },
    update: {},
    create: {
      name: "Usuário Teste",
      email: "teste@email.com",
      password: hashedPassword,
    },
  });

  const existingExpenses = await prisma.expense.count({
    where: { userId: testUser.id },
  });

  if (existingExpenses === 0) {
    await prisma.expense.createMany({
      data: [
        {
          description: "Almoço no restaurante",
          amount: 32.5,
          date: new Date("2026-12-05T00:00:00.000Z"),
          userId: testUser.id,
          categoryId: categoryMap["Alimentação"],
        },
        {
          description: "Combustível da semana",
          amount: 120.0,
          date: new Date("2026-12-03T00:00:00.000Z"),
          userId: testUser.id,
          categoryId: categoryMap["Transporte"],
        },
        {
          description: "Farmácia",
          amount: 58.9,
          date: new Date("2026-12-01T00:00:00.000Z"),
          userId: testUser.id,
          categoryId: categoryMap["Saúde"],
        },
      ],
    });
  }

  console.log("Seed executado com sucesso.");
}

main()
  .catch((error) => {
    console.error("Erro ao executar seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });