
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { createRequest } from "@/api/requestApi";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { showError, showSuccess } from "@/lib/utils";

const requestSchema = z.object({
  title: z.string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(120, "Title cannot exceed 120 characters"),

  priority: z.enum(["1", "2", "3"]),

  skill: z.enum(["api", "ui", "data", "security"]),

  effortPoints: z.coerce
    .number()
    .int()
    .min(1, "Minimum effort is 1")
    .max(5, "Maximum effort is 5"),
});

type RequestFormInput = z.input<typeof requestSchema>;
type RequestFormData = z.output<typeof requestSchema>;

export default function NewRequestPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RequestFormInput, unknown, RequestFormData>({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      title: "",
      priority: "2",
      skill: "api",
      effortPoints: 1,
    },
  });

  const onSubmit = async (data: RequestFormData) => {
    try {
      setError("");

      const response = await createRequest({
        ...data,
        priority: Number(data.priority),
      });
      if(!response?.success){
        showError(response?.message || "Failed to create request");
        return;
      }
      showSuccess("Request created successfully");

      router.push("/");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to create request"
      );
      showError(err instanceof Error ? err.message : "Failed to create request");
    }
  };

  return (
    <main className="mx-auto w-full max-w-xl p-4 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Create New Request</h1>
        <p className="text-sm">
          Enter the request details.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="w-full space-y-5"
      >
        {/* Title */}
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            placeholder="Enter request title"
            {...register("title")}
          />
          {errors.title && (
            <p className="text-sm text-destructive">
              {errors.title.message}
            </p>
          )}
        </div>

        {/* Priority */}
        <div className="space-y-2">
          <Label>Priority</Label>
          <Select
            value={watch("priority")}
            onValueChange={(value) =>
              setValue("priority", value as "1" | "2" | "3", {
                shouldValidate: true,
              })
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1 - High</SelectItem>
              <SelectItem value="2">2 - Medium</SelectItem>
              <SelectItem value="3">3 - Low</SelectItem>
            </SelectContent>
          </Select>
          {errors.priority && (
            <p className="text-sm text-destructive">
              {errors.priority.message}
            </p>
          )}
        </div>

        {/* Skill */}
        <div className="space-y-2">
          <Label>Required Skill</Label>
          <Select
            value={watch("skill")}
            onValueChange={(value) =>
              setValue(
                "skill",
                value as RequestFormData["skill"],
                { shouldValidate: true }
              )
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select skill" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="api">API</SelectItem>
              <SelectItem value="ui">UI</SelectItem>
              <SelectItem value="data">Data</SelectItem>
              <SelectItem value="security">Security</SelectItem>
            </SelectContent>
          </Select>
          {errors.skill && (
            <p className="text-sm text-destructive">
              {errors.skill.message}
            </p>
          )}
        </div>

        {/* Effort Points */}
        <div className="space-y-2">
          <Label htmlFor="effortPoints">
            Effort Points (1–5)
          </Label>
          <Input
            id="effortPoints"
            type="number"
            min={1}
            max={5}
            {...register("effortPoints")}
          />
          {errors.effortPoints && (
            <p className="text-sm text-destructive">
              {errors.effortPoints.message}
            </p>
          )}
        </div>

        {error && (
          <p className="text-sm text-destructive">{error}</p>
        )}

        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
          >
            Cancel
          </Button>

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating..." : "Create Request"}
          </Button>
        </div>
      </form>
    </main>
  );
}
