import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import {
  Fornecedor,
  FornecedorAvaliacao,
  FornecedorBanco,
  FornecedorCertificacao,
  FornecedorContato,
  FornecedorDocumento,
  FornecedorEndereco,
  FornecedorRepresentante,
  FornecedorSegmento,
  FornecedorSegmentoRel,
} from '../models';
import { ApiClientService, ApiQueryParams } from './api-client.service';
import { apiPaths } from './api-paths';

interface PessoaContatoPayload {
  tipo?: string | null;
  valor?: string | null;
  principal?: boolean;
}

interface PessoaPayload {
  nome?: string | null;
  nomeExibicao?: string | null;
  documento?: string | null;
  pessoaJuridica?: {
    razaoSocial?: string | null;
    nomeFantasia?: string | null;
    inscricaoEstadual?: string | null;
    inscricaoMunicipal?: string | null;
    website?: string | null;
  } | null;
  contatos?: PessoaContatoPayload[] | null;
}

type RawRecord = Record<string, unknown>;

function findContatoPrincipal(
  contatos: PessoaContatoPayload[] | null | undefined,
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

function normalizeRepresentante<T extends object>(raw: T): T {
  if (!raw || typeof raw !== 'object') return raw;
  const record = raw as RawRecord;
  const pessoa = record['pessoa'] as PessoaPayload | null | undefined;
  const nome = record['nome'] ?? pessoa?.nomeExibicao ?? pessoa?.nome ?? '';
  const email = record['email'] ?? findContatoPrincipal(pessoa?.contatos, ['EMAIL']);
  const celular =
    record['celular'] ??
    findContatoPrincipal(pessoa?.contatos, ['CELULAR', 'WHATSAPP']);
  const telefone =
    record['telefone'] ?? findContatoPrincipal(pessoa?.contatos, ['TELEFONE']);

  return {
    ...raw,
    nome,
    email,
    celular,
    telefone,
  };
}

function normalizeFornecedor<T extends object>(raw: T): T {
  if (!raw || typeof raw !== 'object') return raw;
  const record = raw as RawRecord;
  const pessoa = record['pessoa'] as PessoaPayload | null | undefined;
  const pj = pessoa?.pessoaJuridica;

  const razaoSocial =
    record['razaoSocial'] ?? pj?.razaoSocial ?? pessoa?.nome ?? '';
  const nomeFantasia =
    record['nomeFantasia'] ??
    pj?.nomeFantasia ??
    pessoa?.nomeExibicao ??
    pessoa?.nome ??
    '';
  const documento = record['documento'] ?? pessoa?.documento ?? '';
  const inscricaoEstadual =
    record['inscricaoEstadual'] ?? pj?.inscricaoEstadual ?? null;
  const inscricaoMunicipal =
    record['inscricaoMunicipal'] ?? pj?.inscricaoMunicipal ?? null;
  const website = record['website'] ?? pj?.website ?? null;
  const email =
    record['email'] ?? findContatoPrincipal(pessoa?.contatos, ['EMAIL']);
  const telefonePrincipal =
    record['telefonePrincipal'] ??
    findContatoPrincipal(pessoa?.contatos, ['TELEFONE', 'CELULAR', 'WHATSAPP']);
  const rawReps = record['representantes'];
  const representantes = Array.isArray(rawReps)
    ? rawReps.map((r) => (r && typeof r === 'object' ? normalizeRepresentante(r as RawRecord) : r))
    : rawReps;

  return {
    ...raw,
    razaoSocial,
    nomeFantasia,
    documento,
    inscricaoEstadual,
    inscricaoMunicipal,
    website,
    email,
    telefonePrincipal,
    ...(representantes !== undefined ? { representantes } : {}),
  };
}

@Injectable({ providedIn: 'root' })
export class FornecedoresService {
  constructor(private api: ApiClientService) {}

  list<T = Fornecedor[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.fornecedores.base, params).pipe(
      map((data) =>
        Array.isArray(data)
          ? (data.map((item) =>
              item && typeof item === 'object' ? normalizeFornecedor(item as RawRecord) : item,
            ) as T)
          : data,
      ),
    );
  }
  get<T = Fornecedor>(id: string | number) {
    return this.api.getById<T>(apiPaths.fornecedores.base, id).pipe(
      map((item) =>
        item && typeof item === 'object' ? (normalizeFornecedor(item as object) as T) : item,
      ),
    );
  }
  create<T = Fornecedor, B = unknown>(body: B) {
    return this.api.create<T, B>(apiPaths.fornecedores.base, body);
  }
  update<T = Fornecedor, B = unknown>(id: string | number, body: B) {
    return this.api.update<T, B>(apiPaths.fornecedores.base, id, body);
  }
  delete(id: string | number) {
    return this.api.remove(apiPaths.fornecedores.base, id);
  }

  segmentos<T = FornecedorSegmento[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.fornecedores.segmentos, params);
  }
  segmentosRel<T = FornecedorSegmentoRel[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.fornecedores.segmentosRel, params);
  }
  vincularSegmento<T = FornecedorSegmentoRel, B = unknown>(body: B) {
    return this.api.create<T, B>(apiPaths.fornecedores.segmentosRel, body);
  }

  enderecos<T = FornecedorEndereco[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.fornecedores.enderecos, params);
  }
  criarEndereco<T = FornecedorEndereco, B = unknown>(body: B) {
    return this.api.create<T, B>(apiPaths.fornecedores.enderecos, body);
  }
  contatos<T = FornecedorContato[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.fornecedores.contatos, params);
  }
  representantes<T = FornecedorRepresentante[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.fornecedores.representantes, params).pipe(
      map((data) =>
        Array.isArray(data)
          ? (data.map((item) =>
              item && typeof item === 'object' ? normalizeRepresentante(item as RawRecord) : item,
            ) as T)
          : data,
      ),
    );
  }
  bancos<T = FornecedorBanco[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.fornecedores.bancos, params);
  }
  documentos<T = FornecedorDocumento[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.fornecedores.documentos, params);
  }
  certificacoes<T = FornecedorCertificacao[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.fornecedores.certificacoes, params);
  }
  avaliacoes<T = FornecedorAvaliacao[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.fornecedores.avaliacoes, params);
  }
}
