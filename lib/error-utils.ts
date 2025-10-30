import type { AxiosError } from "axios";

export type AppError = Error & {
  status?: number;
  code?: string;
  digest?: string;
};

type UnknownError = AppError | (AxiosError & { status?: number }) | Record<string, unknown> | undefined;

export const extractStatus = (error: UnknownError): number | undefined => {
  if (!error) return undefined;
  const maybeNumber = (value: unknown) =>
    typeof value === "number" && Number.isFinite(value) ? value : undefined;

  return (
    maybeNumber((error as AppError).status) ??
    maybeNumber((error as any)?.statusCode) ??
    maybeNumber((error as any)?.response?.status) ??
    maybeNumber((error as any)?.code)
  );
};

export const extractCode = (error: UnknownError): string | undefined => {
  if (!error) return undefined;
  const code = (error as AppError).code ?? (error as any)?.response?.data?.code ?? (error as any)?.code;
  return typeof code === "string" ? code : undefined;
};

export const extractMessage = (error: UnknownError, fallback: string): string => {
  if (!error) return fallback;
  const message =
    (error as any)?.response?.data?.message ??
    (error as Error)?.message ??
    fallback;
  return typeof message === "string" && message.length ? message : fallback;
};

export const buildAppError = (message: string, original: UnknownError): AppError => {
  const error = new Error(message) as AppError;
  error.status = extractStatus(original);
  const code = extractCode(original);
  if (code) {
    error.code = code;
  }
  const digest = (original as any)?.digest;
  if (digest && typeof digest === "string") {
    error.digest = digest;
  }
  return error;
};
