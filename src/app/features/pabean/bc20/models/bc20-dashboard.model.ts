export interface Bc20StatusSummary {
  totalDraft: number;
  totalOnProgress: number;
  totalFinished: number;
}

export interface Bc20StatusSummaryQuery {
  date?: string;
  kodeKantor?: string;
}

export interface Bc20DashboardStat {
  month: string;
  totalPib: number;
  totalInvoice: number;
  totalQty: number;
}

export interface Bc20Dashboard {
  minMonth: string | null;
  maxMonth: string | null;
  stats: Bc20DashboardStat[];
}

export interface Bc20DashboardQuery {
  year?: number;
  kodeKantor?: string;
}
