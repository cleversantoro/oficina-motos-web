import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Router } from '@angular/router';
import { OrdemServico } from '../../../../core/models';
import { OrdensService } from '../../../../core/services/ordens.service';
import { Toast } from '../../../../shared/services/toast';

export interface AgendaGrupo {
  dataIso: string;
  itens: OrdemServico[];
}

function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function addDays(date: Date, days: number): Date {
  const copy = new Date(date.getTime());
  copy.setDate(copy.getDate() + days);
  return copy;
}

@Component({
  selector: 'app-os-agenda',
  imports: [
    DatePipe,
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './os-agenda.html',
  styleUrl: './os-agenda.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OsAgendaComponent implements OnInit {
  private readonly ordensService = inject(OrdensService);
  private readonly router = inject(Router);
  private readonly toast = inject(Toast);

  readonly inicio = signal<string>(toIsoDate(new Date()));
  readonly fim = signal<string>(toIsoDate(addDays(new Date(), 30)));
  readonly ordens = signal<OrdemServico[]>([]);
  readonly loading = signal(false);
  readonly exportingCsv = signal(false);
  readonly error = signal<string | null>(null);

  readonly grupos = computed<AgendaGrupo[]>(() => {
    const map = new Map<string, OrdemServico[]>();
    for (const os of this.ordens()) {
      const rawDate = (os as unknown as Record<string, string | null | undefined>)['previsaoEntrega']
        ?? os.dataAbertura;
      const key = rawDate ? String(rawDate).slice(0, 10) : 'Sem data';
      const bucket = map.get(key) ?? [];
      bucket.push(os);
      map.set(key, bucket);
    }

    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([dataIso, itens]) => ({ dataIso, itens }));
  });

  ngOnInit(): void {
    this.carregarAgenda();
  }

  carregarAgenda(): void {
    this.loading.set(true);
    this.error.set(null);

    this.ordensService
      .agenda<OrdemServico[]>({
        inicio: this.inicio() || undefined,
        fim: this.fim() || undefined,
      })
      .subscribe({
        next: (response) => {
          this.ordens.set(Array.isArray(response) ? response : []);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Não foi possível carregar a agenda de ordens de serviço.');
          this.loading.set(false);
        },
      });
  }

  limparFiltros(): void {
    this.inicio.set(toIsoDate(new Date()));
    this.fim.set(toIsoDate(addDays(new Date(), 30)));
    this.carregarAgenda();
  }

  exportarCsv(): void {
    if (this.exportingCsv()) return;
    this.exportingCsv.set(true);

    this.ordensService.exportarCsv().subscribe({
      next: (blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `agenda-ordens-${new Date().toISOString().slice(0, 10)}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        this.exportingCsv.set(false);
        this.toast.success('Exportação concluída', 'Arquivo CSV baixado com sucesso.');
      },
      error: () => {
        this.exportingCsv.set(false);
        this.toast.error('Erro na exportação', 'Não foi possível exportar o CSV.');
      },
    });
  }

  abrirDetalhe(id: number): void {
    if (!Number.isInteger(id) || id <= 0) return;
    void this.router.navigate(['/ordens', id]);
  }

  voltarParaLista(): void {
    void this.router.navigate(['/ordens']);
  }

  statusLabel(status: string): string {
    const labels: Record<string, string> = {
      Aberta: 'Aberta',
      EmAndamento: 'Em Andamento',
      AguardandoPeca: 'Aguardando Peça',
      Concluida: 'Concluída',
      Cancelada: 'Cancelada',
      Pendente: 'Pendente',
    };
    return labels[status] ?? status;
  }
}
