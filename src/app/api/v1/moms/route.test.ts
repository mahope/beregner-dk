import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { GET } from "./route";

const get = async (query: string) => {
  const res = await GET(new NextRequest(`https://minberegner.dk/api/v1/moms?${query}`));
  return { status: res.status, body: await res.json() };
};

describe("/api/v1/moms", () => {
  it("adds 25% to a price without VAT, also when type is left out", async () => {
    const expected = { beloeb_uden_moms: 1000, moms: 250, beloeb_inkl_moms: 1250, momssats: "25%" };
    expect(await get("beloeb=1000&type=tillaeg")).toEqual({ status: 200, body: expected });
    expect(await get("beloeb=1000")).toEqual({ status: 200, body: expected });
  });

  it("takes 20% out of a price including VAT, not 25%", async () => {
    expect(await get("beloeb=1000&type=fratraek")).toEqual({
      status: 200,
      body: { beloeb_inkl_moms: 1000, moms: 200, beloeb_uden_moms: 800, momssats: "25%" },
    });
  });

  it("rounds to whole øre", async () => {
    // 99.99 × 1.25 = 124.9875 and 99.99 ÷ 1.25 = 79.992
    expect((await get("beloeb=99.99")).body).toMatchObject({ moms: 25, beloeb_inkl_moms: 124.99 });
    expect((await get("beloeb=99.99&type=fratraek")).body).toMatchObject({ moms: 20, beloeb_uden_moms: 79.99 });
  });

  it.each(["", "beloeb=abc", "beloeb=0", "beloeb=-100", "beloeb=1000&type=andet"])(
    "rejects '%s' with 400 and an error text",
    async (query) => {
      const { status, body } = await get(query);
      expect(status).toBe(400);
      expect(body).toEqual({ error: expect.any(String) });
    },
  );
});
