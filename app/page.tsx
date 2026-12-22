"use client";

import { useEffect, useState } from "react";
import { assignRequests, getAllRequests } from "@/api/requestApi";
import { IRequest } from "@/types/request";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { ASSIGNMENT_REASON_LABELS, PRIORITY_CONFIG } from "@/constants/common";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { showError, showSuccess } from "@/lib/utils";

export default function Home() {
  const [requests, setRequests] = useState<IRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [assignmentFilter, setAssignmentFilter] = useState("all");

  const fetchRequests = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllRequests();

      if (!response?.success) {
        throw new Error(response?.message || "Failed to fetch requests");
      }

      setRequests(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong while fetching requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAssignRequests = async () => {
    try {
      setAssigning(true);

      const result = await assignRequests();

      if (!result?.success) {
        showError(result?.message || "Failed to assign requests");
        return;
      }
      showSuccess(`Assigned ${result.data.assignedCount} requests successfully.`);
      await fetchRequests();

    } catch (error) {
      console.error("Failed to assign requests:", error);
    } finally {
      setAssigning(false);
    }
  };

  const filteredRequests = requests.filter((request) => {
    const matchesPriority = priorityFilter === "all" || request.priority === Number(priorityFilter);

    const matchesAssignment =
      assignmentFilter === "all" ||
      (assignmentFilter === "assigned" && !!request.assignedAgentId) ||
      (assignmentFilter === "unassigned" && !request.assignedAgentId);

    return matchesPriority && matchesAssignment;
  });

  return (
    <main className="mx-auto w-full max-w-5xl p-4 space-y-6">
      <div className="flex w-full min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl sm:text-3xl font-bold">
          Requests ({filteredRequests.length})
        </h1>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Button
            onClick={handleAssignRequests}
            disabled={assigning}
            className="w-full sm:w-auto"
          >
            {assigning ? "Assigning..." : "Run Assignment"}
          </Button>

          <Link href="/new-request" className="w-full sm:w-auto">
            <Button className="w-full">+ New Request</Button>
          </Link>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Select value={priorityFilter} onValueChange={(value) => setPriorityFilter(value ?? "all")}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Filter by priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            <SelectItem value="1">High</SelectItem>
            <SelectItem value="2">Medium</SelectItem>
            <SelectItem value="3">Low</SelectItem>
          </SelectContent>
        </Select>

        <Select value={assignmentFilter} onValueChange={(value) => setAssignmentFilter(value ?? "all")}>
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="Filter by assignment" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Requests</SelectItem>
            <SelectItem value="assigned">Assigned</SelectItem>
            <SelectItem value="unassigned">Unassigned</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-3 md:hidden">
        {filteredRequests.length === 0 ? (
          <p className="rounded-md border p-6 text-center text-muted-foreground">
            No requests match the selected filters.
          </p>
        ) : (
          filteredRequests.map((request) => (
            <div key={request.id} className="rounded-lg border p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm text-muted-foreground">{request.id}</p>
                  <h3 className="font-semibold break-words">{request.title}</h3>
                </div>

                <Badge variant="outline" className={PRIORITY_CONFIG[request.priority]?.className}>
                  {PRIORITY_CONFIG[request.priority]?.label ?? "Unknown"}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Skill</p>
                  <p className="capitalize">{request.skill}</p>
                </div>

                <div>
                  <p className="text-muted-foreground">Effort</p>
                  <p>{request.effortPoints} points</p>
                </div>

                <div>
                  <p className="text-muted-foreground">Assigned Agent</p>
                  <p>{request.assignedAgent?.name || "-"}</p>
                </div>

                <div>
                  <p className="text-muted-foreground">Status</p>

                  {request.assignedAgent ? (
                    <Badge variant="secondary">Assigned</Badge>
                  ) : request.assignmentReason ? (
                    <Badge variant="destructive">
                      {ASSIGNMENT_REASON_LABELS[request.assignmentReason] ??
                        request.assignmentReason.replaceAll("_", " ")}
                    </Badge>
                  ) : (
                    <Badge variant="outline">Pending</Badge>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="hidden md:block w-full overflow-x-auto rounded-md border">
        {loading ? (
          <div className="w-full space-y-3">
            <Skeleton className="h-10 w-full" />
            {[...Array(7)].map((_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-lg border p-10 text-center">
            <h2 className="text-lg font-semibold">Failed to load requests</h2>

            <p className="text-sm text-muted-foreground">{error}</p>

            <Button onClick={fetchRequests}>Try Again</Button>
          </div>
        ) : requests.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-lg border p-10 text-center">
            <h2 className="text-lg font-semibold">No requests yet</h2>

            <p className="text-sm text-muted-foreground">Create your first request to get started.</p>

            {/* <Button asChild>
              <Link href="/new-request">Create Request</Link>
            </Button> */}
            <Link href="/new-request">
              <Button>Create Request</Button>
            </Link>
          </div>
        ) : (
          <div className="w-full overflow-x-auto rounded-md border">
            <Table className="min-w-[850px]">
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Priority</TableHead>
                  <TableHead>Skill</TableHead>
                  <TableHead>Effort</TableHead>
                  <TableHead>Assigned Agent</TableHead>
                  <TableHead>Reason</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {filteredRequests.length === 0 ? (
                  <p className="rounded-md border p-8 text-center text-muted-foreground">
                    No requests match the selected filters.
                  </p>
                ) : (
                  filteredRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">{request.id}</TableCell>

                      <TableCell>{request.title}</TableCell>

                      <TableCell>
                        <Badge variant="outline" className={PRIORITY_CONFIG[request.priority]?.className}>
                          {PRIORITY_CONFIG[request.priority]?.label ?? "Unknown"}
                        </Badge>
                      </TableCell>

                      <TableCell className="capitalize">{request.skill}</TableCell>

                      <TableCell>{request.effortPoints}</TableCell>

                      <TableCell>{request.assignedAgent?.name || "-"}</TableCell>

                      <TableCell>
                        {request.assignedAgent ? (
                          <Badge variant="secondary">Assigned</Badge>
                        ) : request.assignmentReason ? (
                          <Badge variant="destructive">
                            {ASSIGNMENT_REASON_LABELS[request.assignmentReason] ??
                              request.assignmentReason.replaceAll("_", " ")}
                          </Badge>
                        ) : (
                          <Badge variant="outline">Pending</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </main>
  );
}
