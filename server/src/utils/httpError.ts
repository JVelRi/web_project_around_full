export const httpError = (message: string, statusCode: number) =>
  Object.assign(new Error(message), { statusCode });
