import { toast } from 'ngx-sonner';
import { problemMessage } from '@shared/validation/problem';

export function notifyError(error: unknown, fallback: string): void {
  toast.error(problemMessage(error, fallback));
}

export function notifySuccess(message: string): void {
  toast.success(message);
}
