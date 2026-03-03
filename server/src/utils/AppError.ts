export class AppError extends Error {
  public readonly status: number;
  public readonly isOperational: boolean;

  constructor(message: string, status?: number) {
    super(message);

    this.status = status || 500;

    // isOperational distinguishes between "planned" errors (e.g. wrong password)
    // and "unplanned" programming errors (e.g. database connection lost)
    this.isOperational = true;

    // Maintains proper stack trace for where our error was thrown (useful for Neovim/Terminal logs)
    Error.captureStackTrace(this, this.constructor);

    // This is a TypeScript-specific fix to ensure 'instanceof AppError' works correctly
    Object.setPrototypeOf(this, AppError.prototype);
  }
}
