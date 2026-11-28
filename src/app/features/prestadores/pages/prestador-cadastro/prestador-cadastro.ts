import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { of, switchMap } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  AtividadeProfissional,
  CreatePrestadorRequest,
  PrestadorStatus,
  PrestadorVinculo,
} from '../../../../core/models/prestador';
import { PrestadoresService } from '../../../../core/services/prestadores.service';
import { Toast } from '../../../../shared/services/toast';

@Component({
  selector: 'app-prestador-cadastro',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './prestador-cadastro.html',
  styleUrl: './prestador-cadastro.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PrestadorCadastroComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly prestadoresService = inject(PrestadoresService);
  private readonly router = inject(Router);
  private readonly toast = inject(Toast);

  readonly loading = signal(false);
  readonly submitting = signal(false);
  readonly modoPessoa = signal<'existente' | 'nova'>('existente');
  readonly pessoas = signal<any[]>([]);
  readonly atividades = signal<AtividadeProfissional[]>([]);
  readonly atividadesSelecionadas = signal<number[]>([]);
  readonly atividadePrincipalId = signal<number | null>(null);

  readonly vinculoOptions: PrestadorVinculo[] = ['Interno', 'Terceirizado'];
  readonly statusOptions: PrestadorStatus[] = ['Ativo', 'Inativo', 'Suspenso', 'Bloqueado'];
  readonly niveis = ['Junior', 'Pleno', 'Senior', 'Especialista'];

  readonly form = this.fb.group({
    // Pessoa existente
    pessoaId: [null as number | null],

    // Nova pessoa
    tipoPessoa: ['PF'],
    pessoaNome: ['', [Validators.maxLength(160)]],
    pessoaNomeExibicao: ['', [Validators.maxLength(160)]],
    pessoaDocumento: ['', [Validators.maxLength(20)]],
    pessoaRazaoSocial: ['', [Validators.maxLength(180)]],
    pessoaEmail: ['', [Validators.email, Validators.maxLength(160)]],
    pessoaTelefone: ['', [Validators.maxLength(30)]],

    // Prestador
    codigo: ['', [Validators.required, Validators.maxLength(40)]],
    tipoVinculo: ['Interno' as PrestadorVinculo, [Validators.required]],
    status: ['Ativo' as PrestadorStatus, [Validators.required]],
    dataInicio: [new Date().toISOString().substring(0, 10)],
    dataFim: [''],
    valorHora: [null as number | null, [Validators.min(0)]],
    observacoes: ['', [Validators.maxLength(500)]],

    // Especialização Mecânico
    mecanicamenteEspecializado: [false],
    matricula: ['', [Validators.maxLength(40)]],
    nivelMecanico: ['Pleno'],
    dataAdmissao: [new Date().toISOString().substring(0, 10)],
  });

  ngOnInit(): void {
    this.carregarDadosIniciais();
  }

  carregarDadosIniciais(): void {
    this.loading.set(true);

    this.prestadoresService.atividadesProfissionais().subscribe({
      next: (lista) => this.atividades.set(lista),
      error: () => this.toast.error('Erro', 'Não foi possível carregar as atividades profissionais.'),
    });

    this.prestadoresService.listPessoas().subscribe({
      next: (lista) => {
        this.pessoas.set(lista);
        if (lista.length === 0) {
          this.modoPessoa.set('nova');
        }
      },
      error: () => {
        this.modoPessoa.set('nova');
      },
    });

    this.prestadoresService.list().subscribe({
      next: (lista) => {
        if (!this.form.controls.codigo.value) {
          const nextNum = lista.length + 1;
          this.form.controls.codigo.setValue(`PREST-${String(nextNum).padStart(3, '0')}`);
        }
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  setModoPessoa(modo: 'existente' | 'nova'): void {
    this.modoPessoa.set(modo);
  }

  toggleAtividade(id: number): void {
    const atuais = this.atividadesSelecionadas();
    if (atuais.includes(id)) {
      const atualizados = atuais.filter((item) => item !== id);
      this.atividadesSelecionadas.set(atualizados);
      if (this.atividadePrincipalId() === id) {
        this.atividadePrincipalId.set(atualizados.length > 0 ? atualizados[0] : null);
      }
    } else {
      const atualizados = [...atuais, id];
      this.atividadesSelecionadas.set(atualizados);
      if (atualizados.length === 1 || this.atividadePrincipalId() === null) {
        this.atividadePrincipalId.set(id);
      }
    }
  }

  setPrincipal(id: number, event?: Event): void {
    event?.stopPropagation();
    if (!this.atividadesSelecionadas().includes(id)) {
      this.atividadesSelecionadas.update((list) => [...list, id]);
    }
    this.atividadePrincipalId.set(id);
  }

  isAtividadeSelected(id: number): boolean {
    return this.atividadesSelecionadas().includes(id);
  }

  isAtividadePrincipal(id: number): boolean {
    return this.atividadePrincipalId() === id;
  }

  hasError(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  salvar(): void {
    const fv = this.form.getRawValue();

    if (this.modoPessoa() === 'existente' && (!fv.pessoaId || Number(fv.pessoaId) <= 0)) {
      this.toast.error('Pessoa obrigatória', 'Selecione uma pessoa cadastrada ou crie uma nova.');
      return;
    }

    if (this.modoPessoa() === 'nova') {
      if (!fv.pessoaNome?.trim() || !fv.pessoaDocumento?.trim()) {
        this.toast.error('Dados da pessoa', 'Informe o nome e o documento (CPF/CNPJ) da pessoa.');
        return;
      }
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.error('Formulário incompleto', 'Preencha todos os campos obrigatórios.');
      return;
    }

    if (this.submitting()) return;
    this.submitting.set(true);

    const resolvePessoaId$ =
      this.modoPessoa() === 'existente'
        ? of(Number(fv.pessoaId))
        : this.prestadoresService
            .createPessoa({
              tipoPessoa: fv.tipoPessoa || 'PF',
              documento: (fv.pessoaDocumento || '').replace(/\D/g, ''),
              nome: fv.pessoaNome?.trim() || '',
              nomeExibicao: fv.pessoaNomeExibicao?.trim() || fv.pessoaNome?.trim() || '',
              ativo: true,
              pessoaFisica: fv.tipoPessoa === 'PF' ? {} : null,
              pessoaJuridica:
                fv.tipoPessoa === 'PJ'
                  ? {
                      razaoSocial: fv.pessoaRazaoSocial?.trim() || fv.pessoaNome?.trim() || '',
                      nomeFantasia: fv.pessoaNomeExibicao?.trim() || fv.pessoaNome?.trim() || null,
                    }
                  : null,
              contatos: [
                ...(fv.pessoaEmail?.trim()
                  ? [{ tipo: 'EMAIL', valor: fv.pessoaEmail.trim(), principal: true }]
                  : []),
                ...(fv.pessoaTelefone?.trim()
                  ? [{ tipo: 'CELULAR', valor: fv.pessoaTelefone.trim(), principal: true }]
                  : []),
              ],
            })
            .pipe(switchMap((pessoaCriada: any) => of(Number(pessoaCriada?.id))));

    resolvePessoaId$
      .pipe(
        switchMap((pessoaId: number) => {
          const payload: CreatePrestadorRequest = {
            pessoaId,
            codigo: fv.codigo?.trim() || '',
            tipoVinculo: fv.tipoVinculo || 'Interno',
            status: fv.status || 'Ativo',
            dataInicio: fv.dataInicio ? `${fv.dataInicio}T00:00:00Z` : null,
            dataFim: fv.dataFim ? `${fv.dataFim}T00:00:00Z` : null,
            valorHora: fv.valorHora !== null && fv.valorHora !== undefined ? Number(fv.valorHora) : null,
            observacoes: fv.observacoes?.trim() || null,
            mecanicamenteEspecializado: !!fv.mecanicamenteEspecializado,
            matricula: fv.mecanicamenteEspecializado ? fv.matricula?.trim() || null : null,
            nivelMecanico: fv.mecanicamenteEspecializado ? fv.nivelMecanico || 'Pleno' : null,
            atividades: this.atividadesSelecionadas().map((ativId) => ({
              atividadeProfissionalId: ativId,
              nivel: fv.nivelMecanico || 'Pleno',
              principal: ativId === this.atividadePrincipalId(),
              ativo: true,
            })),
          };
          return this.prestadoresService.create(payload);
        }),
        switchMap((prestadorCriado) => {
          if (fv.mecanicamenteEspecializado && prestadorCriado?.id) {
            return this.prestadoresService
              .createMecanicoEspecializacao({
                prestadorId: prestadorCriado.id,
                matricula: fv.matricula?.trim() || prestadorCriado.codigo,
                nivel: fv.nivelMecanico || 'Pleno',
                dataAdmissao: fv.dataAdmissao ? `${fv.dataAdmissao}T00:00:00Z` : null,
                observacoes: fv.observacoes?.trim() || null,
              })
              .pipe(
                catchError(() => of(null)),
                switchMap(() => of(prestadorCriado)),
              );
          }
          return of(prestadorCriado);
        }),
      )
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.toast.success('Prestador cadastrado', 'Prestador salvo com sucesso!');
          this.router.navigate(['/prestadores']);
        },
        error: (err: any) => {
          this.submitting.set(false);
          const msg =
            err?.error?.detail ||
            err?.error?.message ||
            'Não foi possível cadastrar o prestador. Verifique os dados.';
          this.toast.error('Erro ao cadastrar', msg);
        },
      });
  }
}
