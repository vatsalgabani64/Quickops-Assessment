import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  // Add Agents
  await prisma.agent.createMany({
    data: [
      { id: "A1", name: "Anika", capacityPoints: 4 },
      { id: "A2", name: "Dev", capacityPoints: 5 },
      { id: "A3", name: "Mira", capacityPoints: 3 },
    ],
  });

  // Add Agent skills
  await prisma.agentSkill.createMany({
    data: [
      { agentId: "A1", skill: "api" },
      { agentId: "A1", skill: "ui" },

      { agentId: "A2", skill: "api" },
      { agentId: "A2", skill: "data" },

      { agentId: "A3", skill: "ui" },
      { agentId: "A3", skill: "data" },
    ],
  });

  // Add Requests
  await prisma.request.createMany({
    data: [
      {
        id: "R101",
        title: "Production API timeout",
        priority: 1,
        createdAt: new Date("2026-11-10T09:00:00Z"),
        skill: "api",
        effortPoints: 3,
      },
      {
        id: "R102",
        title: "Dashboard layout broken",
        priority: 2,
        createdAt: new Date("2026-11-10T09:10:00Z"),
        skill: "ui",
        effortPoints: 2,
      },
      {
        id: "R103",
        title: "Daily export failing",
        priority: 1,
        createdAt: new Date("2026-11-10T09:20:00Z"),
        skill: "data",
        effortPoints: 2,
      },
      {
        id: "R104",
        title: "Add API filter",
        priority: 3,
        createdAt: new Date("2026-11-10T09:30:00Z"),
        skill: "api",
        effortPoints: 1,
      },
      {
        id: "R105",
        title: "Security review request",
        priority: 1,
        createdAt: new Date("2026-11-10T09:40:00Z"),
        skill: "security",
        effortPoints: 1,
      },
      {
        id: "R106",
        title: "API retry handling",
        priority: 2,
        createdAt: new Date("2026-11-10T09:50:00Z"),
        skill: "api",
        effortPoints: 3,
      },
      {
        id: "R107",
        title: "Mobile navigation issue",
        priority: 2,
        createdAt: new Date("2026-11-10T10:00:00Z"),
        skill: "ui",
        effortPoints: 2,
      },
      {
        id: "R108",
        title: "Data cleanup",
        priority: 2,
        createdAt: new Date("2026-11-10T10:10:00Z"),
        skill: "data",
        effortPoints: 3,
      },
      {
        id: "R109",
        title: "Export field mapping",
        priority: 3,
        createdAt: new Date("2026-11-10T10:20:00Z"),
        skill: "data",
        effortPoints: 1,
      },
    ],
  });

  console.log("Database seeding completed!");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });