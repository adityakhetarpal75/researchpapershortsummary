export type Explanation = {
  five_year_old: string;
  undergrad: string;
  phd_defense: string;
};

export type DepthKey = keyof Explanation;

export type ExplainSuccess = {
  ok: true;
  data: Explanation;
};

export type ExplainFailure = {
  ok: false;
  error: string;
};

export type ExplainResponse = ExplainSuccess | ExplainFailure;
