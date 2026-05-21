export interface PointPackage {
  id: string;
  points: number;
  bonusPoints: number;
  price: number;
  popular?: boolean;
}

export const pointPackages: PointPackage[] = [
  { id: "pp-500", points: 500, bonusPoints: 0, price: 500 },
  { id: "pp-1000", points: 1000, bonusPoints: 100, price: 1000 },
  { id: "pp-3000", points: 3000, bonusPoints: 500, price: 3000, popular: true },
  { id: "pp-5000", points: 5000, bonusPoints: 1200, price: 5000 },
  { id: "pp-10000", points: 10000, bonusPoints: 3500, price: 10000 },
];
