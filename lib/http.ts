export function ok<T>(data: T, status = 200): Response {
  return Response.json({ data, error: null }, { status });
}

export function fail(error: string, status: number): Response {
  return Response.json({ data: null, error }, { status });
}
