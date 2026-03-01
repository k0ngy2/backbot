import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
  log: ["query", "info", "warn", "error"],
});

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function sequentialTest() {
  console.log("\n===== 🔁 Sequential test =====");

  for (let i = 0; i < 10; i++) {
    try {
      const bot = await prisma.bot.findUnique({
        where: { id: 1 },
      });

      if (!bot) {
        console.log("❌ Бот не найден");
        continue;
      }

      await prisma.bot.update({
        where: { id: 1 },
        data: { isEnabled: !bot.isEnabled },
      });

      console.log(`✅ Итерация ${i + 1} выполнена`);
    } catch (error) {
      console.error(`❌ Ошибка на итерации ${i + 1}:`, error);
    }
  }
}

async function parallelTest() {
  console.log("\n===== ⚡ Parallel test =====");

  const tasks = Array.from({ length: 20 }).map(async (_, i) => {
    try {
      const bot = await prisma.bot.findUnique({
        where: { id: 1 },
      });

      if (!bot) return;

      await prisma.bot.update({
        where: { id: 1 },
        data: { isEnabled: !bot.isEnabled },
      });

      console.log(`⚡ Параллельная операция ${i + 1} ок`);
    } catch (error) {
      console.error(`❌ Ошибка в параллельной операции ${i + 1}:`, error);
    }
  });

  await Promise.all(tasks);
}

async function transactionTest() {
  console.log("\n===== 🔒 Transaction test =====");

  try {
    await prisma.$transaction(async (tx) => {
      const bot = await tx.bot.findUnique({
        where: { id: 1 },
      });

      if (!bot) throw new Error("Бот не найден");

      await tx.bot.update({
        where: { id: 1 },
        data: { isEnabled: !bot.isEnabled },
      });

      await sleep(2000); // имитация долгой транзакции
    });

    console.log("✅ Транзакция успешно выполнена");
  } catch (error) {
    console.error("❌ Ошибка в транзакции:", error);
  }
}

async function reconnectTest() {
  console.log("\n===== 💤 Idle reconnect test =====");

  try {
    console.log("⏳ Ждём 10 секунд (проверка idle connection)...");
    await sleep(10000);

    const bot = await prisma.bot.findUnique({
      where: { id: 1 },
    });

    console.log("✅ Соединение после паузы работает:", !!bot);
  } catch (error) {
    console.error("❌ Ошибка после паузы:", error);
  }
}

async function main() {
  try {
    console.log("🔌 Подключаемся...");
    await prisma.$connect();
    console.log("✅ Подключение успешно");

    await sequentialTest();
    await parallelTest();
    await transactionTest();
    await reconnectTest();
  } catch (error) {
    console.error("💥 Глобальная ошибка:", error);
  } finally {
    console.log("🔌 Отключаемся...");
    await prisma.$disconnect();
    console.log("✅ Завершено");
  }
}

main();
