

export type ResError = {
  success: false;
  code?: string;
  message: string;
  path?: string;
  requestId?: string;
  hint?: string;
  version?: string;
  stack?: string;
};

export type ApiResponse<SuccessType> =
  | ({ success: true } & SuccessType)
  | ResError;
