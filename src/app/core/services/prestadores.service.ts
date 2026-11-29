import { Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  AtividadeProfissional,
  CreatePrestadorRequest,
  PessoaContatoResumo,
  PessoaResumo,
  Prestador,
  PrestadorAtividade,
  PrestadorMecanico,
  UpdatePrestadorRequest,
} from '../models/prestador';
import { ApiClientService, ApiQueryParams } from './api-client.service';
import { apiPaths } from './api-paths';

type RawPrestadorPayload = Partial<Prestador> & Record<string, unknown>;
type PagedOrArray<T> = T[] | { data?: T[] };

function extractItems<T>(data: PagedOrArray<T> | null | undefined): T[] {
  if (Array.isArray(data)) return data;
  return Array.isArray(data?.data) ? data.data : [];
}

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

function normalizePrestador(raw: RawPrestadorPayload): Prestador {
  const pessoa = raw?.pessoa ?? null;
  const atividades: PrestadorAtividade[] = Array.isArray(raw?.atividades) ? raw.atividades : [];
  const principalAtiv =
    atividades.find((a) => a?.principal && a?.ativo) ??
    atividades.find((a) => a?.principal) ??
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

  list(params?: ApiQueryParams): Observable<Prestador[]> {
    return this.api
      .list<PagedOrArray<RawPrestadorPayload>>(apiPaths.prestadores.base, params)
      .pipe(map((data) => extractItems(data).map((item) => normalizePrestador(item))));
  }

  get(id: string | number): Observable<Prestador> {
    return this.api
      .getById<RawPrestadorPayload>(apiPaths.prestadores.base, id)
      .pipe(map((item) => normalizePrestador(item)));
  }

  create(body: CreatePrestadorRequest): Observable<Prestador> {
    return this.api
      .create<RawPrestadorPayload, CreatePrestadorRequest>(apiPaths.prestadores.base, body)
      .pipe(map((item) => normalizePrestador(item)));
  }

  update(id: string | number, body: UpdatePrestadorRequest): Observable<Prestador> {
    return this.api
      .update<RawPrestadorPayload, UpdatePrestadorRequest>(apiPaths.prestadores.base, id, body)
      .pipe(map((item) => normalizePrestador(item)));
  }

  delete(id: string | number): Observable<unknown> {
    return this.api.remove(apiPaths.prestadores.base, id);
  }

  atividadesProfissionais(): Observable<AtividadeProfissional[]> {
    return this.api
      .list<PagedOrArray<AtividadeProfissional>>(apiPaths.prestadores.atividades)
      .pipe(map((data) => extractItems(data)));
  }

  listPessoas(): Observable<PessoaResumo[]> {
    return this.api
      .list<PagedOrArray<PessoaResumo>>(apiPaths.pessoas.base)
      .pipe(map((data) => extractItems(data)));
  }

  createPessoa<T = PessoaResumo, B = Record<string, unknown>>(body: B): Observable<T> {
    return this.api.create<T, B>(apiPaths.pessoas.base, body);
  }

  createMecanicoEspecializacao(body: {
    prestadorId: number;
    matricula?: string | null;
    nivel?: string | null;
    dataAdmissao?: string | null;
    observacoes?: string | null;
  }): Observable<PrestadorMecanico> {
    return this.api.create<PrestadorMecanico, typeof body>(apiPaths.mecanicos.base, body);
  }
}
