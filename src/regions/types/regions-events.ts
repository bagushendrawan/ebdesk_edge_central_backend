export interface CountDeltaEvent {
  type: 'count_delta';
  ts: string;
  region_id: string;
  region_label?: string;
  region_logic: string;
  payload: {
    delta: {
      IN?: number;
      OUT?: number;
      [key: string]: number | undefined;
    };
    totals: {
      IN?: number;
      OUT?: number;
      [key: string]: number | undefined;
    };
    classwise?: Record<
      string,
      {
        IN?: number;
        OUT?: number;
        [key: string]: number | undefined;
      }
    >;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface OccupancyEvent {
  type: 'occupancy';
  ts: string;
  region_id: string;
  region_label?: string;
  region_logic: string;
  payload: {
    total?: number;
    classwise?: Record<string, number>;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}
