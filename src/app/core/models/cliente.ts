// ============================================================
// CLIENTE — interfaces de resposta e requisição (Schema v2)
// Alinhadas a ClienteResponseDTO / CreateClienteDTO + Pessoa
// ============================================================

import { PessoaResumo } from './prestador';

// ---- Enums ----

export enum ClienteTipo {
  PessoaFisica = 1,
  PessoaJuridica = 2,
}

export function isClientePessoaFisica(tipo?: number | string | null): boolean {
  return Number(tipo) === ClienteTipo.PessoaFisica;
}

export function isClientePessoaJuridica(tipo?: number | string | null): boolean {
  return Number(tipo) === ClienteTipo.PessoaJuridica;
}

export function getClienteTipoLabel(tipo?: number | string | null, descricao?: string | null): string {
  if (Number(tipo) === ClienteTipo.PessoaJuridica) return 'Pessoa Jurídica';
  if (Number(tipo) === ClienteTipo.PessoaFisica) return 'Pessoa Física';
  return descricao || '—';
}

export enum ClienteStatus {
  Inativo = 0,
  Ativo = 1,
  Suspenso = 2,
  Bloqueado = 3,
}



// ---- Response: sub-recursos ----

export interface ClienteOrigem {
  id: number;
  nome: string;
  descricao: string | null;
  ativo?: boolean;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface ClientePf {
  id: number;
  clienteId: number;
  cpf: string;
  rg: string | null;
  dataNascimento: string | null;
  genero: string | null;
  estadoCivil: string | null;
  profissao: string | null;
}

export interface ClientePj {
  id: number;
  clienteId: number;
  cnpj: string;
  razaoSocial: string;
  nomeFantasia: string | null;
  inscricaoEstadual: string | null;
  inscricaoMunicipal: string | null;
  responsavel: string | null;
}

export interface ClienteFinanceiro {
  id: number;
  clienteId: number;
  limiteCredito: number | null;
  prazoPagamento: number | null;
  bloqueado: boolean;
  observacoes: string | null;
}

export interface ClienteAnexo {
  id: number;
  clienteId: number;
  nome: string;
  tipo: string;
  url: string;
  observacao: string | null;
}

export interface ClienteContato {
  id: number;
  clienteId: number;
  tipo: number;
  valor: string;
  principal: boolean;
  observacao: string | null;
}

export interface ClienteDocumento {
  id: number;
  clienteId: number;
  tipo: string;
  documento: string;
  dataEmissao: string | null;
  dataValidade: string | null;
  orgaoExpedidor: string | null;
  principal: boolean;
}

export interface ClienteEndereco {
  id: number;
  clienteId: number;
  tipo: number;
  cep: string;
  logradouro: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;
  pais: string | null;
  complemento: string | null;
  principal: boolean;
}

export interface ClienteIndicacao {
  id: number;
  clienteId: number;
  indicadorNome: string;
  indicadorTelefone: string | null;
  observacao: string | null;
}

export interface ClienteLgpdConsentimento {
  id: number;
  clienteId: number;
  tipo: number;
  aceito: boolean;
  dataConsentimento?: string | null;
  data: string | null;
  validoAte: string | null;
  observacoes: string | null;
  canal: string;
  createdAt?: string;
  updatedAt?: string | null;
}

// ---- Response: entidade principal ----

export interface Cliente {
  id: number;
  codigo: number;
  pessoaId?: number | null;
  pessoa?: PessoaResumo | null;
  origemId: number | null;
  origem: ClienteOrigem | null;
  status: number;
  statusDescricao?: string | null;
  vip: boolean;
  observacoes: string | null;
  financeiro: ClienteFinanceiro | null;
  indicacoes: ClienteIndicacao[];
  consentimentosLgpd: ClienteLgpdConsentimento[];
  createdAt: string;
  updatedAt: string | null;
  // Campos normalizados de Pessoa pelo ClientesService
  nome: string;
  nomeExibicao: string;
  email: string | null;
  telefone: string | null;
  documento: string;
  tipo: number;
  tipoDescricao?: string | null;
  origemCadastroId?: number;
  origemDescricao: string | null;
  pessoaFisica: ClientePf | null;
  pessoaJuridica: ClientePj | null;
  anexos: ClienteAnexo[];
  contatos: ClienteContato[];
  documentos: ClienteDocumento[];
  enderecos: ClienteEndereco[];
}

/** Versão resumida retornada pelo endpoint /table (listagem paginada). */
export interface ClienteTableRow {
  id: number;
  codigo: number;
  nome: string;
  nomeExibicao: string;
  email: string | null;
  telefone: string | null;
  documento: string;
  tipo: number;
  tipoDescricao: string | null;
  status: number;
  statusDescricao: string | null;
  vip: boolean;
  observacoes: string | null;
  createdAt: string;
  updatedAt: string | null;
}

// ---- Requests ----

export interface CreateClienteRequest {
  pessoaId?: number;
  codigo?: number;
  origemId?: number | null;
  status?: number;
  vip?: boolean;
  observacoes?: string | null;
  // Compatibilidade legado
  nome?: string;
  nomeExibicao?: string;
  cpf?: string;
  documento?: string;
  tipo?: ClienteTipo;
  email?: string;
  telefone?: string;
}

export interface UpdateClienteRequest {
  pessoaId?: number;
  codigo?: number;
  origemId: number | null;
  status: number;
  vip: boolean;
  observacoes: string | null;
  // Compatibilidade legado
  nome?: string;
  nomeExibicao?: string;
  documento?: string;
  tipo?: number;
  origemCadastroId?: number;
  telefone?: string | null;
  email?: string | null;
}

export interface CreateClienteOrigemRequest {
  nome: string;
  descricao: string | null;
}
export type UpdateClienteOrigemRequest = CreateClienteOrigemRequest;

export interface CreateClientePfRequest {
  clienteId: number;
  cpf: string;
  rg: string | null;
  dataNascimento: string | null;
  genero: string | null;
  estadoCivil: string | null;
  profissao: string | null;
}
export type UpdateClientePfRequest = CreateClientePfRequest;

export interface CreateClientePjRequest {
  clienteId: number;
  cnpj: string;
  razaoSocial: string;
  nomeFantasia: string | null;
  inscricaoEstadual: string | null;
  inscricaoMunicipal: string | null;
  responsavel: string | null;
}
export type UpdateClientePjRequest = CreateClientePjRequest;

export interface CreateClienteFinanceiroRequest {
  clienteId: number;
  limiteCredito: number | null;
  prazoPagamento: number | null;
  bloqueado: boolean;
  observacoes: string | null;
}
export type UpdateClienteFinanceiroRequest = CreateClienteFinanceiroRequest;

export interface CreateClienteEnderecoRequest {
  clienteId: number;
  tipo: number;
  cep: string;
  logradouro: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;
  pais: string | null;
  complemento: string | null;
  principal: boolean;
}
export type UpdateClienteEnderecoRequest = CreateClienteEnderecoRequest;

export interface CreateClienteContatoRequest {
  clienteId: number;
  tipo: number;
  valor: string;
  principal: boolean;
  observacao: string | null;
}
export type UpdateClienteContatoRequest = CreateClienteContatoRequest;

export interface CreateClienteDocumentoRequest {
  clienteId: number;
  tipo: string;
  documento: string;
  dataEmissao: string | null;
  dataValidade: string | null;
  orgaoExpedidor: string | null;
  principal: boolean;
}
export type UpdateClienteDocumentoRequest = CreateClienteDocumentoRequest;

export interface CreateClienteAnexoRequest {
  clienteId: number;
  nome: string;
  tipo: string;
  url: string;
  observacao: string | null;
}
export type UpdateClienteAnexoRequest = CreateClienteAnexoRequest;

export interface CreateClienteIndicacaoRequest {
  clienteId: number;
  indicadorNome: string;
  indicadorTelefone: string | null;
  observacao: string | null;
}
export type UpdateClienteIndicacaoRequest = CreateClienteIndicacaoRequest;

export interface CreateClienteLgpdConsentimentoRequest {
  clienteId: number;
  tipo: number;
  aceito: boolean;
  data: string | null;
  validoAte: string | null;
  observacoes: string | null;
  canal: string;
}
export type UpdateClienteLgpdConsentimentoRequest = CreateClienteLgpdConsentimentoRequest;
