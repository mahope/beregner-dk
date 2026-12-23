import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { GET as bmi } from "./bmi/route";
import { GET as loen } from "./loen/route";
import { GET as moms } from "./moms/route";
import { GET as index } from "./route";

const handlers: Record<string, (req: NextRequest) => Promise<Response>> = {
  "/api/v1/moms": moms,
  "/api/v1/bmi": bmi,
  "/api/v1/loen": loen,
};

type Endpoint = { method: string; params: Record<string, string>; example: string };
const documented = async () => (await (await index()).json()).endpoints as Record<string, Endpoint>;

describe("/api/v1", () => {
  it("documents exactly the endpoints that exist", async () => {
    const dir = path.resolve(process.cwd(), "src/app/api/v1");
    const existing = readdirSync(dir)
      .filter((name) => existsSync(path.join(dir, name, "route.ts")))
      .map((name) => `/api/v1/${name}`);
    expect(Object.keys(await documented()).sort()).toEqual(existing.sort());
  });

  it("gives examples that work and only use documented parameters", async () => {
    for (const [url, endpoint] of Object.entries(await documented())) {
      const example = new URL(endpoint.example, "https://minberegner.dk");
      expect(example.pathname).toBe(url);
      for (const name of example.searchParams.keys()) expect(endpoint.params).toHaveProperty(name);
      expect((await handlers[url](new NextRequest(example))).status).toBe(200);
    }
  });
});
