import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { GET } from "./route";

const get = async (query: string) => {
  const res = await GET(new NextRequest(`https://minberegner.dk/api/v1/bmi?${query}`));
  return { status: res.status, body: await res.json() };
};

describe("/api/v1/bmi", () => {
  it("answers with BMI, category and ideal weight for the height", async () => {
    // 80 ÷ 1.8² = 24.69; ideal weight 18.5 × 3.24 = 59.94 to 24.9 × 3.24 = 80.68
    expect(await get("vaegt=80&hoejde=180")).toEqual({
      status: 200,
      body: {
        bmi: 24.7,
        kategori: "Normalvægtig",
        ideal_vaegt: { min_kg: 59.9, max_kg: 80.7 },
        input: { vaegt_kg: 80, hoejde_cm: 180 },
      },
    });
  });

  // At 100 cm the BMI equals the weight, so each pair straddles one limit.
  it.each([
    [18.4, "Undervægtig"],
    [18.5, "Normalvægtig"],
    [24.9, "Normalvægtig"],
    [25, "Overvægtig"],
    [29.9, "Overvægtig"],
    [30, "Fedme klasse I"],
    [34.9, "Fedme klasse I"],
    [35, "Fedme klasse II"],
    [39.9, "Fedme klasse II"],
    [40, "Fedme klasse III"],
  ])("puts BMI %s in %s", async (bmi, kategori) => {
    expect((await get(`vaegt=${bmi}&hoejde=100`)).body).toMatchObject({ bmi, kategori });
  });

  it.each(["", "vaegt=80", "hoejde=180", "vaegt=-80&hoejde=180", "vaegt=80&hoejde=-180", "vaegt=x&hoejde=180"])(
    "rejects '%s' with 400 and an error text",
    async (query) => {
      const { status, body } = await get(query);
      expect(status).toBe(400);
      expect(body).toEqual({ error: expect.any(String) });
    },
  );
});
