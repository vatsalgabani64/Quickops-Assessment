import { API_ENDPOINTS } from "@/constants/apiConstants";
import Api from "@/lib/axios";
import { ApiResponse } from "@/types/common";
import { IRequest } from "@/types/request";

export interface ICreateRequest {
  title: string;
  priority: number;
  skill: "api" | "ui" | "data" | "security";
  effortPoints: number;
}
export interface IAssignmentResult {
  assignedCount: number;
  assignedIds: string[];
  unassignedIds: string[];
}

export async function getAllRequests(): Promise<ApiResponse<IRequest[]> | null> {
  const res = await Api.get<ApiResponse<IRequest[]>>(API_ENDPOINTS.requests);
  return res?.data;
}

export async function createRequest(data: ICreateRequest): Promise<ApiResponse<any>>{
  const res = await Api.post<ApiResponse<IRequest>>(API_ENDPOINTS.requests, data);
  return res?.data;
}

export async function assignRequests(): Promise<ApiResponse<IAssignmentResult> | null> {
  const res = await Api.post<ApiResponse<IAssignmentResult>>(
    API_ENDPOINTS.assignRequests
  );
  return res?.data;
}