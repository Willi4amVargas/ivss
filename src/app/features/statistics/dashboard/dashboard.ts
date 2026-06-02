import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
  OnInit,
  DestroyRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';

import { StatisticsService } from '../../../core/services/statistics.service';
import { NotificationService } from '../../../core/services/notification.service';
import {
  StatisticsSummary,
  MorbidityByAge,
  DiagnosisMortality,
  AvgHospitalization,
  StatisticsDateFilter,
} from '../../../core/models/statistics.model';

@Component({
  selector: 'app-statistics-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, BaseChartDirective],
  templateUrl: "./dashboard.html",
  styleUrl: "./dashboard.css"
})
export class DashboardComponent implements OnInit {
  private readonly statsService = inject(StatisticsService);
  private readonly notificationService = inject(NotificationService);
  private readonly destroyRef = inject(DestroyRef);

  // ── Date filter signals ──
  readonly fechaInicio = signal('');
  readonly fechaFin = signal('');

  // ── Data signals ──
  readonly summary = signal<StatisticsSummary | null>(null);
  readonly morbidity = signal<MorbidityByAge[]>([]);
  readonly diagnosisMortality = signal<DiagnosisMortality[]>([]);
  readonly avgHospitalization = signal<AvgHospitalization[]>([]);

  // ── Loading signals ──
  readonly loadingSummary = signal(true);
  readonly loadingMorbidity = signal(true);
  readonly loadingDiagnosis = signal(true);
  readonly loadingHospitalization = signal(true);
  readonly exporting = signal(false);

  // ── Table control signals ──
  readonly dxSoloPrincipal = signal(true);
  readonly dxLimite = signal(10);
  readonly hospLimite = signal(10);

  // ── Skeleton helpers ──
  readonly skeletonCards = Array(6);
  readonly skeletonRows = Array(5);

  // ── Chart configuration ──
  public barChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: { beginAtZero: true }
    },
    plugins: {
      legend: { display: true, position: 'top' },
    }
  };
  public barChartType: ChartType = 'bar';

  // ── Computed: Chart Data ──
  readonly morbidityChartData = computed<ChartData<'bar'>>(() => {
    const data = this.morbidity();
    return {
      labels: data.map(r => r.rango_etario),
      datasets: [
        { data: data.map(r => r.total_ingresos), label: 'Total Ingresos', backgroundColor: '#1a365d' },
        { data: data.map(r => r.total_fallecidos), label: 'Total Fallecidos', backgroundColor: '#ba1a1a' }
      ]
    };
  });

  // ── Computed: max ingresos for morbidity bar ──
  private readonly maxIngresos = computed(() => {
    const data = this.morbidity();
    if (data.length === 0) return 1;
    return Math.max(...data.map((r) => r.total_ingresos));
  });

  // ── Computed: max promedio_dias for hospitalization bar ──
  private readonly maxPromedioDias = computed(() => {
    const data = this.avgHospitalization();
    if (data.length === 0) return 1;
    return Math.max(...data.map((r) => r.promedio_dias));
  });

  // ── Computed: KPI cards ──
  readonly kpiCards = computed(() => {
    const s = this.summary();
    if (!s) return [];

    const mortalityColor =
      s.tasa_mortalidad_global_pct < 5
        ? 'text-emerald-700'
        : s.tasa_mortalidad_global_pct <= 10
          ? 'text-amber-700'
          : 'text-red-700';

    return [
      {
        id: 'total-ingresos',
        label: 'Total Ingresos',
        formattedValue: s.total_ingresos.toLocaleString(),
        icon: '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 0h.008v.008h-.008V7.5Z" /></svg>',
        iconBg: 'bg-blue-100 text-blue-600',
        accentBar: 'bg-gradient-to-r from-blue-500 to-blue-400',
        valueColor: 'text-surface-900',
      },
      {
        id: 'pacientes-unicos',
        label: 'Pacientes Únicos',
        formattedValue: s.total_pacientes_unicos.toLocaleString(),
        icon: '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" /></svg>',
        iconBg: 'bg-indigo-100 text-indigo-600',
        accentBar: 'bg-gradient-to-r from-indigo-500 to-indigo-400',
        valueColor: 'text-surface-900',
      },
      {
        id: 'total-fallecidos',
        label: 'Total Fallecidos',
        formattedValue: s.total_fallecidos.toLocaleString(),
        icon: '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" /></svg>',
        iconBg: 'bg-red-100 text-red-600',
        accentBar: 'bg-gradient-to-r from-red-500 to-red-400',
        valueColor: 'text-red-700',
      },
      {
        id: 'tasa-mortalidad',
        label: 'Tasa de Mortalidad',
        formattedValue: s.tasa_mortalidad_global_pct.toFixed(1) + '%',
        icon: '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 6a7.5 7.5 0 1 0 7.5 7.5h-7.5V6Z" /><path stroke-linecap="round" stroke-linejoin="round" d="M13.5 10.5H21A7.5 7.5 0 0 0 13.5 3v7.5Z" /></svg>',
        iconBg:
          s.tasa_mortalidad_global_pct < 5
            ? 'bg-emerald-100 text-emerald-600'
            : s.tasa_mortalidad_global_pct <= 10
              ? 'bg-amber-100 text-amber-600'
              : 'bg-red-100 text-red-600',
        accentBar:
          s.tasa_mortalidad_global_pct < 5
            ? 'bg-gradient-to-r from-emerald-500 to-emerald-400'
            : s.tasa_mortalidad_global_pct <= 10
              ? 'bg-gradient-to-r from-amber-500 to-amber-400'
              : 'bg-gradient-to-r from-red-500 to-red-400',
        valueColor: mortalityColor,
      },
      {
        id: 'promedio-dias',
        label: 'Promedio Días Estancia',
        formattedValue: s.promedio_dias_global.toFixed(1),
        icon: '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" /></svg>',
        iconBg: 'bg-violet-100 text-violet-600',
        accentBar: 'bg-gradient-to-r from-violet-500 to-violet-400',
        valueColor: 'text-surface-900',
      },
      {
        id: 'promedio-edad',
        label: 'Promedio Edad Ingreso',
        formattedValue: s.promedio_edad_ingreso.toFixed(1),
        icon: '<svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" /></svg>',
        iconBg: 'bg-teal-100 text-teal-600',
        accentBar: 'bg-gradient-to-r from-teal-500 to-teal-400',
        valueColor: 'text-surface-900',
      },
    ];
  });

  ngOnInit(): void {
    this.loadAll();
  }

  // ── Filter actions ──

  applyFilter(): void {
    this.loadAll();
  }

  clearFilter(): void {
    this.fechaInicio.set('');
    this.fechaFin.set('');
    this.loadAll();
  }

  // ── Toggle ──

  toggleDxPrincipal(): void {
    this.dxSoloPrincipal.update((v) => !v);
    this.loadDiagnosisMortality();
  }

  // ── Export ──

  exportExcel(): void {
    this.exporting.set(true);
    const filter = this.buildDateFilter();

    try {
      this.statsService.exportExcel(filter);
      // exportExcel is fire-and-forget (uses fetch internally)
      // Give it a brief moment then report success
      setTimeout(() => {
        this.exporting.set(false);
        this.notificationService.success('Reporte Excel generado exitosamente.');
      }, 1500);
    } catch {
      this.exporting.set(false);
      this.notificationService.error('Error al exportar el reporte Excel.');
    }
  }

  // ── Bar width calculators ──

  morbidityBarWidth(value: number): number {
    const max = this.maxIngresos();
    return max > 0 ? (value / max) * 100 : 0;
  }

  hospBarWidth(value: number): number {
    const max = this.maxPromedioDias();
    return max > 0 ? (value / max) * 100 : 0;
  }

  // ── Mortality badge helper ──

  mortalityBadgeClass(rate: number): string {
    if (rate < 5) return 'bg-emerald-100 text-emerald-700';
    if (rate <= 10) return 'bg-amber-100 text-amber-700';
    return 'bg-red-100 text-red-700';
  }

  // ── Private: build date filter from signals ──

  private buildDateFilter(): StatisticsDateFilter {
    const filter: StatisticsDateFilter = {};
    const start = this.fechaInicio();
    const end = this.fechaFin();
    if (start) filter.fechaInicio = start;
    if (end) filter.fechaFin = end;
    return filter;
  }

  // ── Data loaders ──

  private loadAll(): void {
    this.loadSummary();
    this.loadMorbidity();
    this.loadDiagnosisMortality();
    this.loadAvgHospitalization();
  }

  private loadSummary(): void {
    this.loadingSummary.set(true);
    this.statsService
      .getSummary(this.buildDateFilter())
      .pipe(
        finalize(() => this.loadingSummary.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (data) => this.summary.set(data),
        error: () =>
          this.notificationService.error('Error al cargar el resumen de estadísticas.'),
      });
  }

  private loadMorbidity(): void {
    this.loadingMorbidity.set(true);
    this.statsService
      .getMorbidityByAge(this.buildDateFilter())
      .pipe(
        finalize(() => this.loadingMorbidity.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (data) => this.morbidity.set(data),
        error: () =>
          this.notificationService.error('Error al cargar morbilidad por edad.'),
      });
  }

  loadDiagnosisMortality(): void {
    this.loadingDiagnosis.set(true);
    this.statsService
      .getDiagnosisMortality({
        ...this.buildDateFilter(),
        solodiagnosticoPrincipal: this.dxSoloPrincipal(),
        limite: this.dxLimite(),
      })
      .pipe(
        finalize(() => this.loadingDiagnosis.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (data) => this.diagnosisMortality.set(data),
        error: () =>
          this.notificationService.error('Error al cargar diagnósticos y mortalidad.'),
      });
  }

  loadAvgHospitalization(): void {
    this.loadingHospitalization.set(true);
    this.statsService
      .getAvgHospitalization({
        ...this.buildDateFilter(),
        limite: this.hospLimite(),
      })
      .pipe(
        finalize(() => this.loadingHospitalization.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: (data) => this.avgHospitalization.set(data),
        error: () =>
          this.notificationService.error('Error al cargar estancia promedio.'),
      });
  }
}
