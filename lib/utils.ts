export { cn } from "cn"
import { toast } from "sonner";

export const showError = (message: string, description: string = "") => {
  toast.error(message, {
    description: description || undefined,
  });
};

export const showSuccess = (message: string, description: string = "") => {
  toast.success(message, {
    description: description || undefined,
  });
};