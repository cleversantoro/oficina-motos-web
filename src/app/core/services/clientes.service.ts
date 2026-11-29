import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { Cliente, ClienteAnexo, ClienteTipo } from '../models/cliente';
import { ApiClientService, ApiQueryParams } from './api-client.service';
import { apiPaths } from './api-paths';

interface RawContato {
  tipo?: string | null;
  valor?: string | null;
  principal?: boolean;
}

interface RawDocumento extends Record<string, unknown> {
  orgaoEmissor?: string | null;
  orgaoExpedidor?: string | null;
}

interface RawLgpd extends Record<string, unknown> {
  data?: string | null;
  dataConsentimento?: string | null;
}

interface RawPessoa {
  tipoPessoa?: string | null;
  nome?: string | null;
  nomeExibicao?: string | null;
  documento?: string | null;
  contatos?: RawContato[] | null;
  enderecos?: unknown[] | null;
  documentos?: RawDocumento[] | null;
  anexos?: unknown[] | null;
  pessoaFisica?: Record<string, unknown> | null;
  pessoaJuridica?: Record<string, unknown> | null;
}

interface RawClientePayload extends Record<string, unknown> {
  pessoa?: RawPessoa | null;
  tipo?: number | string | null;
  tipoDescricao?: string | null;
  status?: unknown;
  statusDescricao?: string | null;
  nome?: string | null;
  nomeExibicao?: string | null;
  documento?: string | null;
  email?: string | null;
  telefone?: string | null;
  origem?: { nome?: string | null } | null;
  origemDescricao?: string | null;
  pessoaFisica?: Record<string, unknown> | null;
  pessoaJuridica?: Record<string, unknown> | null;
  contatos?: RawContato[] | null;
  enderecos?: unknown[] | null;
  documentos?: RawDocumento[] | null;
  anexos?: unknown[] | null;
  indicacoes?: unknown[] | null;
  consentimentosLgpd?: RawLgpd[] | null;
}

function findContatoPrincipal(
  contatos: RawContato[] | null | undefined,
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

function normalizeStatus(status: unknown): { code: number; label: string } {
  if (typeof status === 'number') {
    const labels: Record<number, string> = {
      0: 'Inativo',
      1: 'Ativo',
      2: 'Suspenso',
      3: 'Bloqueado',
    };
    return { code: status, label: labels[status] ?? 'Desconhecido' };
  }
  const s = String(status ?? '').trim().toLowerCase();
  if (s === 'ativo' || s === '1') return { code: 1, label: 'Ativo' };
  if (s === 'suspenso' || s === '2') return { code: 2, label: 'Suspenso' };
  if (s === 'bloqueado' || s === '3') return { code: 3, label: 'Bloqueado' };
  if (s === 'inativo' || s === '0') return { code: 0, label: 'Inativo' };
  return { code: 0, label: status ? String(status) : 'Desconhecido' };
}

function normalizeCliente<T>(raw: T): T {
  if (!raw || typeof raw !== 'object') return raw;
  const record = raw as RawClientePayload;
  const pessoa = record.pessoa ?? null;
  const tipoPessoa = (pessoa?.tipoPessoa ?? '').trim().toUpperCase();
  const isPj =
    tipoPessoa === 'PJ' ||
    Number(record.tipo) === ClienteTipo.PessoaJuridica ||
    (!tipoPessoa && !!(record.pessoaJuridica ?? pessoa?.pessoaJuridica));

  const tipo = isPj ? ClienteTipo.PessoaJuridica : ClienteTipo.PessoaFisica;
  const tipoDescricao = isPj ? 'Pessoa Jurídica' : 'Pessoa Física';
  const statusInfo = normalizeStatus(record.status);

  const contatos = Array.isArray(pessoa?.contatos)
    ? pessoa.contatos
    : Array.isArray(record.contatos)
      ? record.contatos
      : [];
  const enderecos = Array.isArray(pessoa?.enderecos)
    ? pessoa.enderecos
    : Array.isArray(record.enderecos)
      ? record.enderecos
      : [];
  const documentos = (
    Array.isArray(pessoa?.documentos)
      ? pessoa.documentos
      : Array.isArray(record.documentos)
        ? record.documentos
        : []
  ).map((d) => ({
    ...d,
    orgaoEmissor: d.orgaoEmissor ?? d.orgaoExpedidor ?? null,
    orgaoExpedidor: d.orgaoExpedidor ?? d.orgaoEmissor ?? null,
  }));
  const anexos = Array.isArray(pessoa?.anexos)
    ? pessoa.anexos
    : Array.isArray(record.anexos)
      ? record.anexos
      : [];

  const consentimentosLgpd = (
    Array.isArray(record.consentimentosLgpd) ? record.consentimentosLgpd : []
  ).map((l) => ({
    ...l,
    data: l.data ?? l.dataConsentimento ?? null,
    dataConsentimento: l.dataConsentimento ?? l.data ?? null,
  }));

  const pfRaw = pessoa?.pessoaFisica ?? record.pessoaFisica ?? null;
  const pjRaw = pessoa?.pessoaJuridica ?? record.pessoaJuridica ?? null;
  const documento = record.documento ?? pessoa?.documento ?? '';

  return {
    ...record,
    nome: record.nome ?? pessoa?.nome ?? '',
    nomeExibicao: record.nomeExibicao ?? pessoa?.nomeExibicao ?? pessoa?.nome ?? '',
    documento,
    email: record.email ?? findContatoPrincipal(contatos, ['EMAIL']),
    telefone:
      record.telefone ??
      findContatoPrincipal(contatos, ['CELULAR', 'TELEFONE', 'WHATSAPP']),
    tipo,
    tipoDescricao: record.tipoDescricao ?? tipoDescricao,
    status: statusInfo.code,
    statusDescricao: record.statusDescricao ?? statusInfo.label,
    origemDescricao: record.origemDescricao ?? record.origem?.nome ?? null,
    pessoaFisica:
      !isPj && pfRaw ? { ...pfRaw, cpf: pfRaw['cpf'] ?? documento } : null,
    pessoaJuridica:
      isPj && pjRaw ? { ...pjRaw, cnpj: pjRaw['cnpj'] ?? documento } : null,
    contatos,
    enderecos,
    documentos,
    anexos,
    indicacoes: Array.isArray(record.indicacoes) ? record.indicacoes : [],
    consentimentosLgpd,
  } as unknown as T;
}

@Injectable({ providedIn: 'root' })
export class ClientesService {
  constructor(private api: ApiClientService) {}

  // Clientes
  list<T = Cliente[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.clientes.base, params).pipe(
      map((data) =>
        Array.isArray(data)
          ? (data.map((item) => normalizeCliente(item)) as T)
          : data,
      ),
    );
  }

  search<T = Cliente[]>(term: string) {
    return this.api.list<T>(apiPaths.clientes.base, { search: term });
  }

  listTable<T = Cliente[]>(params?: ApiQueryParams) {
    return this.api.listTable<T>(apiPaths.clientes.table, params);
  }

  get<T = Cliente>(id: string | number) {
    return this.api
      .getById<T>(apiPaths.clientes.base, id)
      .pipe(map((item) => (item ? normalizeCliente(item) : item)));
  }
  create<T = Cliente, B = unknown>(body: B) {
    return this.api.create<T, B>(apiPaths.clientes.base, body);
  }
  update<T = Cliente, B = unknown>(id: string | number, body: B) {
    return this.api.update<T, B>(apiPaths.clientes.base, id, body);
  }
  delete(id: string | number) {
    return this.api.remove(apiPaths.clientes.base, id);
  }

  // Pessoa (unificada)
  createPessoa<T = unknown, B = unknown>(body: B) {
    return this.api.create<T, B>(apiPaths.pessoas.base, body);
  }
  updatePessoa<T = unknown, B = unknown>(id: string | number, body: B) {
    return this.api.update<T, B>(apiPaths.pessoas.base, id, body);
  }

  // PF / PJ
  createPf<T = unknown, B = unknown>(body: B) {
    return this.api.create<T, B>(apiPaths.pessoas.pf, body);
  }
  updatePf<T = unknown, B = unknown>(id: string | number, body: B) {
    return this.api.update<T, B>(apiPaths.pessoas.pf, id, body);
  }
  createPj<T = unknown, B = unknown>(body: B) {
    return this.api.create<T, B>(apiPaths.pessoas.pj, body);
  }
  updatePj<T = unknown, B = unknown>(id: string | number, body: B) {
    return this.api.update<T, B>(apiPaths.pessoas.pj, id, body);
  }

  // Relacionamentos diversos
  createOrigem<T = unknown, B = unknown>(body: B) {
    return this.api.create<T, B>(apiPaths.clientes.origens, body);
  }
  createLgpd<T = unknown, B = unknown>(body: B) {
    return this.api.create<T, B>(apiPaths.clientes.lgpd, body);
  }
  createIndicacao<T = unknown, B = unknown>(body: B) {
    return this.api.create<T, B>(apiPaths.clientes.indicacoes, body);
  }
  createFinanceiro<T = unknown, B = unknown>(body: B) {
    return this.api.create<T, B>(apiPaths.clientes.financeiros, body);
  }
  createEndereco<T = unknown, B = unknown>(body: B) {
    return this.api.create<T, B>(apiPaths.pessoas.enderecos, body);
  }
  createDocumento<T = unknown, B = unknown>(body: B) {
    return this.api.create<T, B>(apiPaths.pessoas.documentos, body);
  }
  createContato<T = unknown, B = unknown>(body: B) {
    return this.api.create<T, B>(apiPaths.pessoas.contatos, body);
  }
  createAnexo<T = unknown, B = unknown>(body: B) {
    return this.api.create<T, B>(apiPaths.pessoas.anexos, body);
  }

  getAnexos<T = ClienteAnexo[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.pessoas.anexos, params);
  }

  uploadAnexo<T = ClienteAnexo>(pessoaId: number, file: File, observacao?: string) {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('pessoaId', String(pessoaId));
    if (observacao) fd.append('observacao', observacao);
    return this.api.uploadFile<T>(`${apiPaths.pessoas.anexos}/upload`, fd);
  }

  deleteAnexo(id: string | number) {
    return this.api.remove(apiPaths.pessoas.anexos, id);
  }

  // Endereços
  updateEndereco<T = unknown, B = unknown>(id: string | number, body: B) {
    return this.api.update<T, B>(apiPaths.pessoas.enderecos, id, body);
  }

  deleteEndereco(id: string | number) {
    return this.api.remove(apiPaths.pessoas.enderecos, id);
  }

  // Contatos
  updateContato<T = unknown, B = unknown>(id: string | number, body: B) {
    return this.api.update<T, B>(apiPaths.pessoas.contatos, id, body);
  }

  deleteContato(id: string | number) {
    return this.api.remove(apiPaths.pessoas.contatos, id);
  }

  // Financeiro
  updateFinanceiro<T = unknown, B = unknown>(id: string | number, body: B) {
    return this.api.update<T, B>(apiPaths.clientes.financeiros, id, body);
  }
}
