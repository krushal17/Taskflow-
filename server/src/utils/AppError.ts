export class AppError extends Error {
  public statusCode: number;
  public code: string;
  public details?: Record<string, string[]>;

  constructor(statusCode: number, message: string, code?: string, details?: Record<string, string[]>) {
    super(message);
    this.statusCode = statusCode;
    this.code = code || 'ERROR';
    this.details = details;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
