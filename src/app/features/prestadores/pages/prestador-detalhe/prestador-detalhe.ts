import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Prestador } from '../../../../core/models/prestador';
import { PrestadoresService } from '../../../../core/services/prestadores.service';
import { SIMPLE_TABS_IMPORTS } from '../../../../shared/ui/simple-primitives';

@Component({
  selector: 'app-prestador-detalhe',
  standalone: true,
  imports: [CommonModule, RouterLink, ...SIMPLE_TABS_IMPORTS],
  templateUrl: './prestador-detalhe.html',
  styleUrl: './prestador-detalhe.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrestadorDetalheComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly prestadoresService = inject(PrestadoresService);

  readonly prestador = signal<Prestador | null>(null);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    const numericId = Number(idParam);
    if (!idParam || Number.isNaN(numericId) || numericId <= 0) {
      this.error.set('ID do prestador inválido.');
      this.loading.set(false);
      return;
    }
    this.loadPrestador(numericId);
  }

  loadPrestador(id: number): void {
    this.loading.set(true);
    this.error.set('');
    this.prestadoresService.get(id).subscribe({
      next: (item) => {
        this.prestador.set(item);
        this.loading.set(false);
      },
      error: (err: any) => {
        this.error.set(err?.error?.message ?? 'Prestador não encontrado.');
        this.loading.set(false);
      },
    });
  }

  voltar(): void {
    this.router.navigate(['/prestadores']);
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

  isAtivo(p: Prestador): boolean {
    return (p.status ?? '').toUpperCase() === 'ATIVO';
  }

  primaryCity(p: Prestador): string {
    const enderecos = p.pessoa?.enderecos ?? [];
    const e = enderecos.find((en) => en.principal) ?? enderecos[0];
    return e ? `${e.cidade}, ${e.estado}` : '-';
  }

  formatDate(d: string | null | undefined): string {
    if (!d) return '-';
    return new Date(d).toLocaleDateString('pt-BR');
  }

  diaSemanaLabel(dia: number): string {
    return ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][dia] ?? String(dia);
  }
}
