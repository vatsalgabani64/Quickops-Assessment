import { describe, it, expect, vi } from "vitest";
import { runAssignment } from "./request-utils";
import { Prisma } from "@/app/generated/prisma/client";
// import type { Prisma } from "../../app/generated/prisma/client";

type TestAgent = {
  id: string;
  capacityPoints: number;
  skills: { skill: string }[];
  requests: { effortPoints: number }[];
};

type TestRequest = {
  id: string;
  skill: string;
  effortPoints: number;
  priority: number;
  createdAt: Date;
  assignedAgentId: string | null;
  assignmentReason: string | null;
};

// mock transaction client
function createMockTransaction(
  agents: TestAgent[],
  requests: TestRequest[]
) {
  const tx = {
    agent: {
      findMany: vi.fn(async () =>
        agents.map((agent) => ({
          ...agent,
          requests: requests
            .filter((request) => request.assignedAgentId === agent.id)
            .map((request) => ({
              effortPoints: request.effortPoints,
            })),
        }))
      ),
    },
    request: {
      findMany: vi.fn(async () =>
        requests.filter((request) => request.assignedAgentId === null)
      ),

      update: vi.fn(async ({ where, data }: any) => {
        const request = requests.find((r) => r.id === where.id);

        if (!request) {
          throw new Error("Request not found");
        }

        Object.assign(request, data);

        return request;
      }),
    },
  };

  return tx as unknown as Prisma.TransactionClient;
}

describe("runAssignment", () => {

  //case 1
  it("should return no_matching_skill when no agent has the required skill", async () => {
    const agents: TestAgent[] = [
      {
        id: "A1",
        capacityPoints: 5,
        skills: [{ skill: "ui" }],
        requests: [],
      },
    ];

    const requests: TestRequest[] = [
      {
        id: "R101",
        skill: "api",
        effortPoints: 2,
        priority: 1,
        createdAt: new Date(),
        assignedAgentId: null,
        assignmentReason: null,
      },
    ];

    const tx = createMockTransaction(agents, requests);

    const result = await runAssignment(tx);

    expect(result.assignedCount).toBe(0);
    expect(result.unassignedRequests).toEqual([
      { id: "R101", reason: "no_matching_skill" },
    ]);
  });

  //case 2
  it("should return no_capacity when agents have the skill but insufficient capacity", async () => {
    const agents: TestAgent[] = [
      {
        id: "A1",
        capacityPoints: 3,
        skills: [{ skill: "api" }],
        requests: [],
      },
    ];

    const requests: TestRequest[] = [
      {
        id: "R100",
        skill: "api",
        effortPoints: 3,
        priority: 1,
        createdAt: new Date(),
        assignedAgentId: "A1",
        assignmentReason: null,
      },
      {
        id: "R101",
        skill: "api",
        effortPoints: 1,
        priority: 2,
        createdAt: new Date(),
        assignedAgentId: null,
        assignmentReason: null,
      },
    ];

    const tx = createMockTransaction(agents, requests);

    const result = await runAssignment(tx);

    expect(result.assignedCount).toBe(0);
    expect(result.unassignedRequests).toEqual([
      { id: "R101", reason: "no_capacity" },
    ]);
  });

  //case 3
  it("should select the agent with the lowest ID when remaining capacity is equal", async () => {
    const agents: TestAgent[] = [
      {
        id: "A2",
        capacityPoints: 5,
        skills: [{ skill: "api" }],
        requests: [],
      },
      {
        id: "A1",
        capacityPoints: 5,
        skills: [{ skill: "api" }],
        requests: [],
      },
    ];

    const requests: TestRequest[] = [
      {
        id: "R101",
        skill: "api",
        effortPoints: 2,
        priority: 1,
        createdAt: new Date(),
        assignedAgentId: null,
        assignmentReason: null,
      },
    ];

    const tx = createMockTransaction(agents, requests);

    const result = await runAssignment(tx);

    expect(result.assignedCount).toBe(1);
    expect(requests[0].assignedAgentId).toBe("A1");
  });

  //case 4
  it("should not change existing assignments when run again", async () => {
    const agents: TestAgent[] = [
      {
        id: "A1",
        capacityPoints: 5,
        skills: [{ skill: "api" }],
        requests: [],
      },
    ];

    const requests: TestRequest[] = [
      {
        id: "R101",
        skill: "api",
        effortPoints: 2,
        priority: 1,
        createdAt: new Date(),
        assignedAgentId: null,
        assignmentReason: null,
      },
    ];

    const tx = createMockTransaction(agents, requests);

    const firstResult = await runAssignment(tx);
    const updateCountAfterFirstRun = vi.mocked(tx.request.update).mock.calls.length;

    const secondResult = await runAssignment(tx);
    const updateCountAfterSecondRun = vi.mocked(tx.request.update).mock.calls.length;

    expect(firstResult.assignedCount).toBe(1);
    expect(secondResult.assignedCount).toBe(0);
    expect(secondResult.unassignedRequests).toEqual([]);

    expect(requests[0].assignedAgentId).toBe("A1");
    expect(updateCountAfterSecondRun).toBe(updateCountAfterFirstRun);
  });
});