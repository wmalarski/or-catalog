type DummyJsonFetchErrorOptions = {
  cause?: unknown;
  status?: number;
  statusText?: string;
  body?: unknown;
};

export class DummyJsonFetchError extends Error {
  readonly status?: number;
  readonly statusText?: string;
  readonly body?: unknown;

  constructor(
    message: string,
    { body, cause, status, statusText }: DummyJsonFetchErrorOptions = {},
  ) {
    super(message, { cause });
    this.name = "DummyJsonFetchError";
    this.status = status;
    this.statusText = statusText;
    this.body = body;
  }
}
