import type { Measure, Size } from "./products";

export interface BodyRow {
  size: Size;
  /** Italian size */
  it: string;
  measures: [string, string, string];
}

/** Body measurements in cm (not garment measurements): chest, waist, hips. Sample figures for the concept range. */
export const BODY_CHART: Record<"uomo" | "donna", { columns: [Measure, Measure, Measure]; rows: BodyRow[] }> = {
  uomo: {
    columns: ["chest", "waist", "hips"],
    rows: [
      { size: "XS", it: "44", measures: ["86–90", "74–78", "88–92"] },
      { size: "S", it: "46", measures: ["91–95", "79–83", "93–97"] },
      { size: "M", it: "48", measures: ["96–100", "84–88", "98–102"] },
      { size: "L", it: "50", measures: ["101–105", "89–93", "103–107"] },
      { size: "XL", it: "52", measures: ["106–110", "94–98", "108–112"] },
    ],
  },
  donna: {
    columns: ["chest", "waist", "hips"],
    rows: [
      { size: "XS", it: "38", measures: ["80–83", "62–65", "88–91"] },
      { size: "S", it: "40", measures: ["84–87", "66–69", "92–95"] },
      { size: "M", it: "42", measures: ["88–92", "70–74", "96–100"] },
      { size: "L", it: "44", measures: ["93–98", "75–80", "101–106"] },
    ],
  },
};
