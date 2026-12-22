-- CreateEnum
CREATE TYPE "Skill" AS ENUM ('api', 'ui', 'data', 'security');

-- CreateTable
CREATE TABLE "Agent" (
    "id" VARCHAR(10) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "capacityPoints" INTEGER NOT NULL,

    CONSTRAINT "Agent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgentSkill" (
    "id" UUID NOT NULL,
    "agentId" VARCHAR(10) NOT NULL,
    "skill" "Skill" NOT NULL,

    CONSTRAINT "AgentSkill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Request" (
    "id" VARCHAR(20) NOT NULL,
    "title" VARCHAR(120) NOT NULL,
    "priority" SMALLINT NOT NULL,
    "createdAt" TIMESTAMPTZ(6) NOT NULL,
    "skill" "Skill" NOT NULL,
    "effortPoints" INTEGER NOT NULL,
    "assignedAgentId" VARCHAR(10),
    "assignmentReason" TEXT,

    CONSTRAINT "Request_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AgentSkill_agentId_skill_key" ON "AgentSkill"("agentId", "skill");

-- AddForeignKey
ALTER TABLE "AgentSkill" ADD CONSTRAINT "AgentSkill_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "Agent"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Request" ADD CONSTRAINT "Request_assignedAgentId_fkey" FOREIGN KEY ("assignedAgentId") REFERENCES "Agent"("id") ON DELETE SET NULL ON UPDATE CASCADE;
