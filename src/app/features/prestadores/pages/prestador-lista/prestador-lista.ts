import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  TemplateRef,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/auth/auth.service';
import { canPerformBusinessAction } from '../../../../core/auth/rbac-access.helper';
import { Prestador } from '../../../../core/models/prestador';
import { PrestadoresService } from '../../../../core/services/prestadores.service';
import { Toast } from '../../../../shared/services/toast';
import { ConfirmModalComponent } from '../../../../shared/ui/confirm-modal';
import { DatatableColumn, DatatableComponent } from '../../../../shared/ui/datatable';

export type PrestadorStatusFilter = 'TODOS' | 'ATIVO' | 'INATIVO' | 'SUSPENSO' | 'BLOQUEADO';

@Component({
  selector: 'app-prestador-lista',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, DatatableComponent, ConfirmModalComponent],
  templateUrl: './prestador-lista.html',
  styleUrl: './prestador-lista.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrestadorListaComponent implements OnInit {
  @ViewChild('nomeTpl', { static: true }) nomeTpl?: TemplateRef<{ $implicit: Prestador }>;
  @ViewChild('vinculoTpl', { static: true }) vinculoTpl?: TemplateRef<{ $implicit: Prestador }>;
  @ViewChild('statusTpl', { static: true }) statusTpl?: TemplateRef<{ $implicit: Prestador }>;
  @ViewChild('valorHoraTpl', { static: true }) valorHoraTpl?: TemplateRef<{ $implicit: Prestador }>;
  @ViewChild('acoesTpl', { static: true }) acoesTpl?: TemplateRef<{ $implicit: Prestador }>;

  private readonly prestadoresService = inject(PrestadoresService);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(Toast);
  private readonly router = inject(Router);

  readonly prestadores = signal<Prestador[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly statusFilter = signal<PrestadorStatusFilter>('TODOS');
  readonly somenteMecanicos = signal(false);
  readonly mostrarModal = signal(false);
  readonly itemParaDeletarId = signal<number | null>(null);

  readonly statusOptions: ReadonlyArray<{ label: string; value: PrestadorStatusFilter }> = [
    { label: 'Todos', value: 'TODOS' },
    { label: 'Ativos', value: 'ATIVO' },
    { label: 'Inativos', value: 'INATIVO' },
    { label: 'Suspensos', value: 'SUSPENSO' },
    { label: 'Bloqueados', value: 'BLOQUEADO' },
  ];

  columns: DatatableColumn<any>[] = [];

  readonly totalPrestadores = computed(() => this.prestadores().length);
  readonly totalAtivos = computed(
    () => this.prestadores().filter((p) => (p.status ?? '').toUpperCase() === 'ATIVO').length,
  );
  readonly totalMecanicos = computed(() => this.prestadores().filter((p) => p.isMecanico).length);
  readonly totalTerceirizados = computed(
    () =>
      this.prestadores().filter((p) => (p.tipoVinculo ?? '').toUpperCase() === 'TERCEIRIZADO')
        .length,
  );

  readonly filtered = computed(() => {
    const status = this.statusFilter();
    const onlyMec = this.somenteMecanicos();
    return this.prestadores().filter((p) => {
      if (status !== 'TODOS' && (p.status ?? '').toUpperCase() !== status) return false;
      if (onlyMec && !p.isMecanico) return false;
      return true;
    });
  });

  ngOnInit(): void {
    this.columns = [
      { field: 'nome', header: 'Prestador', subField: 'atividadePrincipal', cellTemplate: this.nomeTpl },
      { field: 'codigo', header: 'Código' },
      { field: 'tipoVinculo', header: 'Vínculo', cellTemplate: this.vinculoTpl },
      { field: 'documento', header: 'Documento' },
      { field: 'valorHora', header: 'Valor/Hora', cellTemplate: this.valorHoraTpl },
      { field: 'status', header: 'Status', cellTemplate: this.statusTpl },
      { field: 'id', header: 'Ações', sortable: false, align: 'right', cellTemplate: this.acoesTpl },
    ];
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.prestadoresService.list().subscribe({
      next: (items) => {
        this.prestadores.set(items);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Não foi possível carregar a lista de prestadores.');
        this.loading.set(false);
      },
    });
  }

  setStatusFilter(status: PrestadorStatusFilter): void {
    this.statusFilter.set(status);
  }

  toggleSomenteMecanicos(): void {
    this.somenteMecanicos.update((v) => !v);
  }

  openDetails(item: Prestador): void {
    if (item?.id != null) {
      this.router.navigate(['/prestadores', item.id]);
    }
  }

  initials(p: Prestador): string {
    const nome = (p.nome ?? '').trim();
    if (!nome) return '?';
    const parts = nome.split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return nome.slice(0, 2).toUpperCase();
  }

  statusClass(status: string | null | undefined): string {
    switch ((status ?? '').toUpperCase()) {
      case 'ATIVO':
        return 'ativo';
      case 'SUSPENSO':
        return 'suspenso';
      case 'INATIVO':
      case 'BLOQUEADO':
        return 'inativo';
      default:
        return '';
    }
  }

  canCreate(): boolean {
    return canPerformBusinessAction(this.authService.currentRole(), 'prestadores', 'create');
  }

  canDelete(): boolean {
    return canPerformBusinessAction(this.authService.currentRole(), 'prestadores', 'delete');
  }

  abrirModal(id: number): void {
    this.itemParaDeletarId.set(id);
    this.mostrarModal.set(true);
  }

  fecharModal(): void {
    this.mostrarModal.set(false);
    this.itemParaDeletarId.set(null);
  }

  executarExclusao(): void {
    const id = this.itemParaDeletarId();
    if (id !== null) {
      const prestador = this.prestadores().find((p) => p.id === id);
      const nome = prestador?.nome ?? `Prestador #${id}`;
      this.prestadoresService.delete(id).subscribe({
        next: () => {
          this.prestadores.update((list) => list.filter((p) => p.id !== id));
          this.toast.success('Prestador excluído', `"${nome}" foi removido com sucesso.`);
        },
        error: () => {
          this.toast.error('Erro ao excluir', 'Não foi possível excluir o prestador.');
        },
      });
    }
    this.fecharModal();
  }
}
