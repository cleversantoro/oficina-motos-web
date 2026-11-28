import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  AtividadeProfissional,
  CreatePrestadorRequest,
  PessoaContatoResumo,
  Prestador,
  UpdatePrestadorRequest,
} from '../models/prestador';
import { ApiClientService } from './api-client.service';
import { apiPaths } from './api-paths';

function findContatoPrincipal(
  contatos: PessoaContatoResumo[] | null | undefined,
  tipos: string[],
): string | null {
  if (!Array.isArray(contatos) || contatos.length === 0) return null;
  const filtrados = contatos.filter(
    (c) => !!c?.valor && tipos.includes((c.tipo ?? '').trim().toUpperCase()),
  );
  if (filtrados.length === 0) return null;
  const principal = filtrados.find((c) => c.principal);
  return (principal ?? filtrados[0]).valor ?? null;
}

function normalizePrestador(raw: any): Prestador {
  const pessoa = raw?.pessoa ?? null;
  const atividades = Array.isArray(raw?.atividades) ? raw.atividades : [];
  const principalAtiv =
    atividades.find((a: any) => a?.principal && a?.ativo) ??
    atividades.find((a: any) => a?.principal) ??
    atividades[0] ??
    null;

  const nome =
    pessoa?.nomeExibicao ||
    pessoa?.nome ||
    raw?.nome ||
    raw?.codigo ||
    `Prestador #${raw?.id ?? ''}`;

  return {
    ...raw,
    pessoa,
    atividades,
    disponibilidades: Array.isArray(raw?.disponibilidades) ? raw.disponibilidades : [],
    experiencias: Array.isArray(raw?.experiencias) ? raw.experiencias : [],
    certificacoes: Array.isArray(raw?.certificacoes) ? raw.certificacoes : [],
    mecanico: raw?.mecanico ?? null,
    nome,
    documento: pessoa?.documento ?? raw?.documento ?? '',
    tipoPessoa: pessoa?.tipoPessoa ?? 'PF',
    emailPrincipal: findContatoPrincipal(pessoa?.contatos, ['EMAIL']),
    telefonePrincipal: findContatoPrincipal(pessoa?.contatos, [
      'CELULAR',
      'TELEFONE',
      'WHATSAPP',
    ]),
    atividadePrincipal: principalAtiv?.atividadeNome ?? null,
    isMecanico: !!raw?.mecanico,
  } as Prestador;
}

@Injectable({ providedIn: 'root' })
export class PrestadoresService {
  constructor(private api: ApiClientService) {}

  list(params?: Record<string, any>): Observable<Prestador[]> {
    return this.api
      .list<any>(apiPaths.prestadores.base, params)
      .pipe(
        map((data: any) => {
          const items = Array.isArray(data) ? data : data?.data ?? [];
          return items.map((item: any) => normalizePrestador(item));
        }),
      );
  }

  get(id: string | number): Observable<Prestador> {
    return this.api
      .getById<any>(apiPaths.prestadores.base, id)
      .pipe(map((item: any) => normalizePrestador(item)));
  }

  create(body: CreatePrestadorRequest): Observable<Prestador> {
    return this.api
      .create<any>(apiPaths.prestadores.base, body)
      .pipe(map((item: any) => normalizePrestador(item)));
  }

  update(id: string | number, body: UpdatePrestadorRequest): Observable<Prestador> {
    return this.api
      .update<any>(apiPaths.prestadores.base, id, body)
      .pipe(map((item: any) => normalizePrestador(item)));
  }

  delete(id: string | number): Observable<any> {
    return this.api.remove(apiPaths.prestadores.base, id);
  }

  atividadesProfissionais(): Observable<AtividadeProfissional[]> {
    return this.api.list<any>(apiPaths.prestadores.atividades).pipe(
      map((data: any) => (Array.isArray(data) ? data : data?.data ?? [])),
    );
  }

  listPessoas(): Observable<any[]> {
    return this.api.list<any>(apiPaths.pessoas.base).pipe(
      map((data: any) => (Array.isArray(data) ? data : data?.data ?? [])),
    );
  }

  createPessoa(body: any): Observable<any> {
    return this.api.create<any>(apiPaths.pessoas.base, body);
  }

  createMecanicoEspecializacao(body: {
    prestadorId: number;
    matricula?: string | null;
    nivel?: string | null;
    dataAdmissao?: string | null;
    observacoes?: string | null;
  }): Observable<any> {
    return this.api.create<any>(apiPaths.mecanicos.base, body);
  }
}
