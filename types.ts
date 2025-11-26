export enum ExpenseCategory {
  PLANNING = '설계/인허가',
  FOUNDATION = '기초공사',
  STRUCTURE = '골조공사',
  EXTERIOR = '외장공사',
  ROOFING = '지붕공사',
  INSULATION = '단열공사',
  WINDOW = '창호공사',
  ELECTRICAL = '전기/통신',
  PLUMBING = '설비/배관',
  INTERIOR = '내장/목공',
  FLOORING = '바닥/타일',
  PAINTING = '도장/도배',
  LANDSCAPING = '조경/부대토목',
  MISC = '기타경비'
}

export interface CostBreakdown {
  material: number;
  labor: number;
  equipment: number;
  other: number;
}

export interface ConstructionLog {
  id: string;
  date: string; // YYYY-MM-DD
  category: ExpenseCategory;
  description: string;
  costs: CostBreakdown;
  weather?: string;
  workersCount?: number;
}

export interface SummaryStats {
  totalCost: number;
  totalMaterial: number;
  totalLabor: number;
  totalEquipment: number;
  totalOther: number;
}

export type ViewState = 'dashboard' | 'logs' | 'entry';