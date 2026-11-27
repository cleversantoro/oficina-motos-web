import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { ApiClientService } from './api-client.service';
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

function normalizeRepresentante<T extends Record<string, any>>(raw: T): T {
  if (!raw || typeof raw !== 'object') return raw;
  const pessoa = raw['pessoa'] as PessoaPayload | null | undefined;
  const nome =
    raw['nome'] ?? pessoa?.nomeExibicao ?? pessoa?.nome ?? '';
  const email =
    raw['email'] ?? findContatoPrincipal(pessoa?.contatos, ['EMAIL']);
  const celular =
    raw['celular'] ??
    findContatoPrincipal(pessoa?.contatos, ['CELULAR', 'WHATSAPP']);
  const telefone =
    raw['telefone'] ?? findContatoPrincipal(pessoa?.contatos, ['TELEFONE']);

  return {
    ...raw,
    nome,
    email,
    celular,
    telefone,
  };
}

function normalizeFornecedor<T extends Record<string, any>>(raw: T): T {
  if (!raw || typeof raw !== 'object') return raw;
  const pessoa = raw['pessoa'] as PessoaPayload | null | undefined;
  const pj = pessoa?.pessoaJuridica;

  const razaoSocial =
    raw['razaoSocial'] ?? pj?.razaoSocial ?? pessoa?.nome ?? '';
  const nomeFantasia =
    raw['nomeFantasia'] ??
    pj?.nomeFantasia ??
    pessoa?.nomeExibicao ??
    pessoa?.nome ??
    '';
  const documento = raw['documento'] ?? pessoa?.documento ?? '';
  const inscricaoEstadual =
    raw['inscricaoEstadual'] ?? pj?.inscricaoEstadual ?? null;
  const inscricaoMunicipal =
    raw['inscricaoMunicipal'] ?? pj?.inscricaoMunicipal ?? null;
  const website = raw['website'] ?? pj?.website ?? null;
  const email =
    raw['email'] ?? findContatoPrincipal(pessoa?.contatos, ['EMAIL']);
  const telefonePrincipal =
    raw['telefonePrincipal'] ??
    findContatoPrincipal(pessoa?.contatos, ['TELEFONE', 'CELULAR', 'WHATSAPP']);
  const representantes = Array.isArray(raw['representantes'])
    ? raw['representantes'].map((r: any) => normalizeRepresentante(r))
    : raw['representantes'];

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

  list(params?: Record<string, any>) {
    return this.api
      .list(apiPaths.fornecedores.base, params)
      .pipe(
        map((data: any) =>
          Array.isArray(data) ? data.map((item) => normalizeFornecedor(item)) : data,
        ),
      );
  }
  get(id: string | number) {
    return this.api
      .getById(apiPaths.fornecedores.base, id)
      .pipe(map((item: any) => (item ? normalizeFornecedor(item) : item)));
  }
  create(body: any) {
    return this.api.create(apiPaths.fornecedores.base, body);
  }
  update(id: string | number, body: any) {
    return this.api.update(apiPaths.fornecedores.base, id, body);
  }
  delete(id: string | number) {
    return this.api.remove(apiPaths.fornecedores.base, id);
  }

  segmentos(params?: Record<string, any>) {
    return this.api.list(apiPaths.fornecedores.segmentos, params);
  }
  segmentosRel(params?: Record<string, any>) {
    return this.api.list(apiPaths.fornecedores.segmentosRel, params);
  }
  vincularSegmento(body: any) {
    return this.api.create(apiPaths.fornecedores.segmentosRel, body);
  }

  enderecos(params?: Record<string, any>) {
    return this.api.list(apiPaths.fornecedores.enderecos, params);
  }
  criarEndereco(body: any) {
    return this.api.create(apiPaths.fornecedores.enderecos, body);
  }
  contatos(params?: Record<string, any>) {
    return this.api.list(apiPaths.fornecedores.contatos, params);
  }
  representantes(params?: Record<string, any>) {
    return this.api
      .list(apiPaths.fornecedores.representantes, params)
      .pipe(
        map((data: any) =>
          Array.isArray(data)
            ? data.map((item) => normalizeRepresentante(item))
            : data,
        ),
      );
  }
  bancos(params?: Record<string, any>) {
    return this.api.list(apiPaths.fornecedores.bancos, params);
  }
  documentos(params?: Record<string, any>) {
    return this.api.list(apiPaths.fornecedores.documentos, params);
  }
  certificacoes(params?: Record<string, any>) {
    return this.api.list(apiPaths.fornecedores.certificacoes, params);
  }
  avaliacoes(params?: Record<string, any>) {
    return this.api.list(apiPaths.fornecedores.avaliacoes, params);
  }
}
