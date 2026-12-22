import { IAgent } from "./agent";

export interface IRequest {
  id: string;
  title: string;
  priority: number;
  skill: string;
  effortPoints: number;
  assignedAgentId: string | null;
  assignmentReason: string | null;
  assignedAgent: IAgent | null;
}