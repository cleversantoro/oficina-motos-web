import { Injectable } from '@angular/core';
import { map } from 'rxjs';
import { ClienteTipo } from '../models/cliente';
import { ApiClientService } from './api-client.service';
import { apiPaths } from './api-paths';

function findContatoPrincipal(
  contatos: Array<{ tipo?: string | null; valor?: string | null; principal?: boolean }> | null | undefined,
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

function normalizeCliente(raw: any): any {
  if (!raw || typeof raw !== 'object') return raw;
  const pessoa = raw.pessoa ?? null;
  const tipoPessoa = (pessoa?.tipoPessoa ?? '').trim().toUpperCase();
  const isPj =
    tipoPessoa === 'PJ' ||
    Number(raw.tipo) === ClienteTipo.PessoaJuridica ||
    (!tipoPessoa && !!(raw.pessoaJuridica ?? pessoa?.pessoaJuridica));

  const tipo = isPj ? ClienteTipo.PessoaJuridica : ClienteTipo.PessoaFisica;
  const tipoDescricao = isPj ? 'Pessoa Jurídica' : 'Pessoa Física';
  const statusInfo = normalizeStatus(raw.status);

  const contatos = Array.isArray(pessoa?.contatos)
    ? pessoa.contatos
    : Array.isArray(raw.contatos)
      ? raw.contatos
      : [];
  const enderecos = Array.isArray(pessoa?.enderecos)
    ? pessoa.enderecos
    : Array.isArray(raw.enderecos)
      ? raw.enderecos
      : [];
  const documentos = (
    Array.isArray(pessoa?.documentos)
      ? pessoa.documentos
      : Array.isArray(raw.documentos)
        ? raw.documentos
        : []
  ).map((d: any) => ({
    ...d,
    orgaoEmissor: d.orgaoEmissor ?? d.orgaoExpedidor ?? null,
    orgaoExpedidor: d.orgaoExpedidor ?? d.orgaoEmissor ?? null,
  }));
  const anexos = Array.isArray(pessoa?.anexos)
    ? pessoa.anexos
    : Array.isArray(raw.anexos)
      ? raw.anexos
      : [];

  const consentimentosLgpd = (
    Array.isArray(raw.consentimentosLgpd) ? raw.consentimentosLgpd : []
  ).map((l: any) => ({
    ...l,
    data: l.data ?? l.dataConsentimento ?? null,
    dataConsentimento: l.dataConsentimento ?? l.data ?? null,
  }));

  const pfRaw = pessoa?.pessoaFisica ?? raw.pessoaFisica ?? null;
  const pjRaw = pessoa?.pessoaJuridica ?? raw.pessoaJuridica ?? null;
  const documento = raw.documento ?? pessoa?.documento ?? '';

  return {
    ...raw,
    nome: raw.nome ?? pessoa?.nome ?? '',
    nomeExibicao: raw.nomeExibicao ?? pessoa?.nomeExibicao ?? pessoa?.nome ?? '',
    documento,
    email: raw.email ?? findContatoPrincipal(contatos, ['EMAIL']),
    telefone:
      raw.telefone ??
      findContatoPrincipal(contatos, ['CELULAR', 'TELEFONE', 'WHATSAPP']),
    tipo,
    tipoDescricao: raw.tipoDescricao ?? tipoDescricao,
    status: statusInfo.code,
    statusDescricao: raw.statusDescricao ?? statusInfo.label,
    origemDescricao: raw.origemDescricao ?? raw.origem?.nome ?? null,
    pessoaFisica:
      !isPj && pfRaw ? { ...pfRaw, cpf: pfRaw.cpf ?? documento } : null,
    pessoaJuridica:
      isPj && pjRaw ? { ...pjRaw, cnpj: pjRaw.cnpj ?? documento } : null,
    contatos,
    enderecos,
    documentos,
    anexos,
    indicacoes: Array.isArray(raw.indicacoes) ? raw.indicacoes : [],
    consentimentosLgpd,
  };
}

@Injectable({ providedIn: 'root' })
export class ClientesService {
  constructor(private api: ApiClientService) {}

  // Clientes
  list(params?: Record<string, any>) {
    return this.api
      .list(apiPaths.clientes.base, params)
      .pipe(
        map((data: any) =>
          Array.isArray(data) ? data.map((item) => normalizeCliente(item)) : data,
        ),
      );
  }

  search<T = any>(term: string) {
    return this.api.list<T>(apiPaths.clientes.base, { search: term });
  }

  listTable(params?: Record<string, any>) {
    return this.api.listTable(apiPaths.clientes.table, params);
  }

  get(id: string | number) {
    return this.api
      .getById(apiPaths.clientes.base, id)
      .pipe(map((item: any) => (item ? normalizeCliente(item) : item)));
  }
  create(body: any) {
    return this.api.create(apiPaths.clientes.base, body);
  }
  update(id: string | number, body: any) {
    return this.api.update(apiPaths.clientes.base, id, body);
  }
  delete(id: string | number) {
    return this.api.remove(apiPaths.clientes.base, id);
  }

  // Pessoa (unificada)
  createPessoa(body: any) {
    return this.api.create(apiPaths.pessoas.base, body);
  }
  updatePessoa(id: string | number, body: any) {
    return this.api.update(apiPaths.pessoas.base, id, body);
  }

  // PF / PJ
  createPf(body: any) {
    return this.api.create(apiPaths.pessoas.pf, body);
  }
  updatePf(id: string | number, body: any) {
    return this.api.update(apiPaths.pessoas.pf, id, body);
  }
  createPj(body: any) {
    return this.api.create(apiPaths.pessoas.pj, body);
  }
  updatePj(id: string | number, body: any) {
    return this.api.update(apiPaths.pessoas.pj, id, body);
  }

  // Relacionamentos diversos
  createOrigem(body: any) {
    return this.api.create(apiPaths.clientes.origens, body);
  }
  createLgpd(body: any) {
    return this.api.create(apiPaths.clientes.lgpd, body);
  }
  createIndicacao(body: any) {
    return this.api.create(apiPaths.clientes.indicacoes, body);
  }
  createFinanceiro(body: any) {
    return this.api.create(apiPaths.clientes.financeiros, body);
  }
  createEndereco(body: any) {
    return this.api.create(apiPaths.pessoas.enderecos, body);
  }
  createDocumento(body: any) {
    return this.api.create(apiPaths.pessoas.documentos, body);
  }
  createContato(body: any) {
    return this.api.create(apiPaths.pessoas.contatos, body);
  }
  createAnexo(body: any) {
    return this.api.create(apiPaths.pessoas.anexos, body);
  }

  getAnexos(params?: Record<string, any>) {
    return this.api.list(apiPaths.pessoas.anexos, params);
  }

  uploadAnexo(pessoaId: number, file: File, observacao?: string) {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('pessoaId', String(pessoaId));
    if (observacao) fd.append('observacao', observacao);
    return this.api.uploadFile<any>(`${apiPaths.pessoas.anexos}/upload`, fd);
  }

  deleteAnexo(id: string | number) {
    return this.api.remove(apiPaths.pessoas.anexos, id);
  }

  // Endereços
  updateEndereco(id: string | number, body: any) {
    return this.api.update(apiPaths.pessoas.enderecos, id, body);
  }

  deleteEndereco(id: string | number) {
    return this.api.remove(apiPaths.pessoas.enderecos, id);
  }

  // Contatos
  updateContato(id: string | number, body: any) {
    return this.api.update(apiPaths.pessoas.contatos, id, body);
  }

  deleteContato(id: string | number) {
    return this.api.remove(apiPaths.pessoas.contatos, id);
  }

  // Financeiro
  updateFinanceiro(id: string | number, body: any) {
    return this.api.update(apiPaths.clientes.financeiros, id, body);
  }
}
