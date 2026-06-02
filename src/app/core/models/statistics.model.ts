export interface StatisticsSummary {
  total_ingresos: number;
  total_pacientes_unicos: number;
  total_fallecidos: number;
  tasa_mortalidad_global_pct: number;
  promedio_dias_global: number;
  promedio_edad_ingreso: number;
}

export interface MorbidityByAge {
  rango_etario: string;
  total_ingresos: number;
  total_fallecidos: number;
  tasa_mortalidad_pct: number;
}

export interface DiagnosisMortality {
  icd_code: string;
  icd_title: string;
  total_casos: number;
  casos_fallecidos: number;
  tasa_mortalidad_pct: number;
  promedio_dias_hospitalizacion: number;
}

export interface AvgHospitalization {
  icd_code: string;
  icd_title: string;
  total_casos: number;
  promedio_dias: number;
  min_dias: number;
  max_dias: number;
}

export interface StatisticsDateFilter {
  fechaInicio?: string;
  fechaFin?: string;
}

export interface DiagnosisMortalityParams extends StatisticsDateFilter {
  solodiagnosticoPrincipal?: boolean;
  limite?: number;
}

export interface AvgHospitalizationParams extends StatisticsDateFilter {
  limite?: number;
}
