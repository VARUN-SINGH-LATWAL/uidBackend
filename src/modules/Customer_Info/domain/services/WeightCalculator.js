const DENSITY = {
  CARBIDE: 15.6, // g/cm³
  STEEL: 7.85    // g/cm³
};

export function calculateWeight({ DiaExt, DiaInt, Longit, CodPie }) {
  if (!DiaExt || !Longit) return 0;

  const OD = parseFloat(DiaExt);
  const ID = parseFloat(DiaInt || 0);
  const length = parseFloat(Longit);

  if (isNaN(OD) || isNaN(length)) return 0;

  // Invalid geometry
  if (!isNaN(ID) && ID > OD) return "N/A";

  // mm → cm
  const outerRadius = (OD / 2) / 10;
  const innerRadius = (ID / 2) / 10;
  const lengthCm = length / 10;

  // Select density
  const density =
    CodPie?.includes("B")
      ? DENSITY.CARBIDE
      : DENSITY.STEEL;

  // Volume of hollow cylinder (cm³)
  const volume =
    Math.PI * lengthCm * (outerRadius ** 2 - innerRadius ** 2);

  // Weight in KG
  const weightKg = (volume * density) / 1000;

  return Number(Math.abs(weightKg).toFixed(2));
}
