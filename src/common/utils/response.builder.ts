import { Response } from "express";

interface BaseResponse {
  Success: boolean;
  Message: string;
  Object?: unknown;
  Errors?: string[];
}

interface PaginatedResponse extends BaseResponse {
  PageNumber: number;
  PageSize: number;
  TotalSize: number;
}

export function successResponse(
  res: Response,
  statusCode: number,
  message: string,
  data?: unknown
) {
  const body: BaseResponse = {
    Success: true,
    Message: message,
  };
  if (data !== undefined) {
    body.Object = data;
  }
  return res.status(statusCode).json(body);
}

export function errorResponse(
  res: Response,
  statusCode: number,
  message: string,
  errors?: string[]
) {
  const body: BaseResponse = {
    Success: false,
    Message: message,
  };
  if (errors && errors.length > 0) {
    body.Errors = errors;
  }
  return res.status(statusCode).json(body);
}

export function paginatedResponse(
  res: Response,
  statusCode: number,
  message: string,
  data: unknown,
  pageNumber: number,
  pageSize: number,
  totalSize: number
) {
  const body: PaginatedResponse = {
    Success: true,
    Message: message,
    Object: data,
    PageNumber: pageNumber,
    PageSize: pageSize,
    TotalSize: totalSize,
  };
  return res.status(statusCode).json(body);
}
