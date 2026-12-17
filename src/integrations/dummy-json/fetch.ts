import * as v from "valibot";

import { DummyJsonFetchError } from "./error";

type DummyJsonQuery = Record<string, string | number | undefined | null>;

type FetchDummyJsonArgs<TSchema extends v.GenericSchema> = {
  path: string;
  schema: TSchema;
  query?: DummyJsonQuery;
  options?: RequestInit;
};

const DUMMY_JSON_BASE = "https://dummyjson.com";

const errorBodySchema = v.object({ message: v.string() });

export const fetchDummyJson = async <TSchema extends v.GenericSchema>({
  options,
  path,
  query,
  schema,
}: FetchDummyJsonArgs<TSchema>): Promise<v.InferOutput<TSchema>> => {
  const params = buildSearchParams(query);
  const url = `${DUMMY_JSON_BASE}${path}?${params}`;

  let response: Response;
  try {
    response = await fetch(url, options);
  } catch (cause) {
    throw new DummyJsonFetchError(`Failed to send request to ${path}`, { cause });
  }

  if (!response.ok) {
    const body = await readErrorBody(response);
    const parsedErrorBody = v.safeParse(errorBodySchema, body);
    const apiMessage = parsedErrorBody.success ? parsedErrorBody.output.message : undefined;
    const status = `${response.status}${response.statusText ? ` ${response.statusText}` : ""}`;

    throw new DummyJsonFetchError(
      `Request to ${path} failed with status ${status}${apiMessage ? `: ${apiMessage}` : ""}`,
      {
        body,
        status: response.status,
        statusText: response.statusText,
      },
    );
  }

  let json: unknown;
  try {
    json = await response.json();
  } catch (cause) {
    throw new DummyJsonFetchError(`Failed to parse JSON response from ${path}`, {
      cause,
      status: response.status,
      statusText: response.statusText,
    });
  }

  try {
    return v.parse(schema, json);
  } catch (cause) {
    throw new DummyJsonFetchError(`Response from ${path} failed schema validation`, {
      body: json,
      cause,
      status: response.status,
      statusText: response.statusText,
    });
  }
};

type AuthorizedFetchDummyJson<TSchema extends v.GenericSchema> = FetchDummyJsonArgs<TSchema> & {
  token: string;
};

/** @public */
export const authorizedFetchDummyJson = async <TSchema extends v.GenericSchema>({
  token,
  options,
  ...args
}: AuthorizedFetchDummyJson<TSchema>) => {
  const headers = new Headers(options?.headers);
  headers.append("Authorization", `Bearer ${token}`);
  return fetchDummyJson({ ...args, options: { ...options, headers } });
};

const buildSearchParams = (query?: DummyJsonQuery): URLSearchParams => {
  const entries = Object.entries(query || {});
  const pairs = entries.flatMap(([key, value]) =>
    value !== undefined && value !== null ? [[key, `${value as string}`]] : [],
  );
  return new URLSearchParams(pairs);
};

const readErrorBody = async (response: Response): Promise<unknown> => {
  try {
    const text = await response.text();
    if (!text) {
      return undefined;
    }

    const result = v.safeParse(v.pipe(v.string(), v.parseJson()), text);
    return result.success ? result.output : text;
  } catch {
    return undefined;
  }
};
