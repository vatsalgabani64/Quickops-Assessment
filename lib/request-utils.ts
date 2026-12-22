import { Prisma } from "@/app/generated/prisma/client";

export async function runAssignment(tx: Prisma.TransactionClient) {
  // Get all agents
  const agents = await tx.agent.findMany({
    include: {
      skills: true,
      requests: {
        select: {
          effortPoints: true,
        },
      },
    },
  });

  // Calculate remaining capacity
  const remainingCapacityMap = new Map<string, number>();

  for (const agent of agents) {
    const totalEffortPoints = agent.requests.reduce(
      (sum, req) => sum + req.effortPoints,
      0
    );

    remainingCapacityMap.set(
      agent.id,
      agent.capacityPoints - totalEffortPoints
    );
  }

  // Get unassigned requests in the required order
  const requests = await tx.request.findMany({
    where: { assignedAgentId: null },
    orderBy: [
      { priority: "asc" },
      { createdAt: "asc" },
      { id: "asc" },
    ],
  });

  let assignedCount = 0;
  const unassignedRequests: { id: string; reason: string }[] = [];

  for (const request of requests) {
    const agentsWithSkill = agents.filter((agent) =>
      agent.skills.some((skill) => skill.skill === request.skill)
    );

    if (agentsWithSkill.length === 0) {
      await tx.request.update({
        where: { id: request.id },
        data: { assignmentReason: "no_matching_skill" },
      });

      unassignedRequests.push({
        id: request.id,
        reason: "no_matching_skill",
      });
      continue;
    }

    const eligibleAgents = agentsWithSkill.filter(
      (agent) =>
        (remainingCapacityMap.get(agent.id) ?? 0) >= request.effortPoints
    );

    if (eligibleAgents.length === 0) {
      await tx.request.update({
        where: { id: request.id },
        data: { assignmentReason: "no_capacity" },
      });

      unassignedRequests.push({
        id: request.id,
        reason: "no_capacity",
      });
      continue;
    }

    eligibleAgents.sort((a, b) => {
      const remainingA = remainingCapacityMap.get(a.id) ?? 0;
      const remainingB = remainingCapacityMap.get(b.id) ?? 0;

      return remainingB - remainingA || a.id.localeCompare(b.id);
    });

    const selectedAgent = eligibleAgents[0];

    await tx.request.update({
      where: { id: request.id },
      data: {
        assignedAgentId: selectedAgent.id,
        assignmentReason: null,
      },
    });

    remainingCapacityMap.set(
      selectedAgent.id,
      (remainingCapacityMap.get(selectedAgent.id) ?? 0) -
        request.effortPoints
    );

    assignedCount++;
  }

  return { assignedCount, unassignedRequests };
}