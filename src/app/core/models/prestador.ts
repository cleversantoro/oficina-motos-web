// ============================================================
// PRESTADOR — interfaces de resposta e requisição
// Baseadas em PrestadorResponseDTO / CreatePrestadorDTO (backend)
// ============================================================

export type PrestadorStatus = 'Inativo' | 'Ativo' | 'Suspenso' | 'Bloqueado';
export type PrestadorVinculo = 'Interno' | 'Terceirizado';

export interface PessoaPfResumo {
  pessoaId: number;
  rg: string | null;
  dataNascimento: string | null;
  genero: string | null;
  estadoCivil: string | null;
  profissao: string | null;
}

export interface PessoaPjResumo {
  pessoaId: number;
  razaoSocial: string;
  nomeFantasia: string | null;
  inscricaoEstadual: string | null;
  inscricaoMunicipal: string | null;
  responsavel: string | null;
  website: string | null;
}

export interface PessoaContatoResumo {
  id: number;
  pessoaId: number;
  tipo: string;
  valor: string;
  principal: boolean;
  observacao: string | null;
}

export interface PessoaEnderecoResumo {
  id: number;
  pessoaId: number;
  tipo: string;
  cep: string | null;
  logradouro: string;
  numero: string;
  bairro: string;
  cidade: string;
  estado: string;
  pais: string;
  complemento: string | null;
  principal: boolean;
  observacao: string | null;
}

export interface PessoaDocumentoResumo {
  id: number;
  pessoaId: number;
  tipo: string;
  numero: string;
  dataEmissao: string | null;
  dataValidade: string | null;
  orgaoExpedidor: string | null;
  arquivoUrl: string | null;
  observacoes: string | null;
}

export interface PessoaAnexoResumo {
  id: number;
  pessoaId: number;
  nome: string;
  tipo: string;
  url: string;
  observacao: string | null;
  tamanhoBytes: number | null;
  mimeType: string | null;
}

export interface PessoaResumo {
  id: number;
  codigo: number;
  tipoPessoa: 'PF' | 'PJ' | string;
  documento: string;
  nome: string;
  nomeExibicao: string;
  ativo: boolean;
  observacoes: string | null;
  pessoaFisica: PessoaPfResumo | null;
  pessoaJuridica: PessoaPjResumo | null;
  contatos: PessoaContatoResumo[];
  enderecos: PessoaEnderecoResumo[];
  documentos: PessoaDocumentoResumo[];
  anexos: PessoaAnexoResumo[];
}

export interface AtividadeProfissional {
  id: number;
  codigo: string;
  nome: string;
  descricao: string | null;
  ativo: boolean;
}

export interface PrestadorAtividade {
  prestadorId: number;
  atividadeProfissionalId: number;
  atividadeNome: string | null;
  nivel: string | null;
  principal: boolean;
  ativo: boolean;
}

export interface PrestadorDisponibilidade {
  id: number;
  prestadorId: number;
  diaSemana: number;
  horaInicio: string;
  horaFim: string;
  ativo: boolean;
}

export interface PrestadorExperiencia {
  id: number;
  prestadorId: number;
  empresa: string;
  cargo: string | null;
  descricao: string | null;
  dataInicio: string | null;
  dataFim: string | null;
  atual: boolean;
}

export interface PrestadorCertificacao {
  id: number;
  prestadorId: number;
  titulo: string;
  instituicao: string | null;
  dataEmissao: string | null;
  dataValidade: string | null;
  codigoCertificacao: string | null;
  arquivoUrl: string | null;
}

export interface PrestadorMecanico {
  id: number;
  prestadorId: number;
  matricula: string | null;
  nivel: string | null;
  dataAdmissao: string | null;
  observacoes: string | null;
}

export interface Prestador {
  id: number;
  pessoaId: number;
  pessoa: PessoaResumo | null;
  codigo: string;
  tipoVinculo: PrestadorVinculo | string;
  status: PrestadorStatus | string;
  dataInicio: string | null;
  dataFim: string | null;
  valorHora: number | null;
  observacoes: string | null;
  mecanico: PrestadorMecanico | null;
  createdAt: string;
  updatedAt: string | null;
  atividades: PrestadorAtividade[];
  disponibilidades: PrestadorDisponibilidade[];
  experiencias: PrestadorExperiencia[];
  certificacoes: PrestadorCertificacao[];

  // Campos normalizados para tabela/filtros
  nome: string;
  documento: string;
  tipoPessoa: string;
  emailPrincipal: string | null;
  telefonePrincipal: string | null;
  atividadePrincipal: string | null;
  isMecanico: boolean;
}

export interface CreatePrestadorAtividadeRequest {
  atividadeProfissionalId: number;
  nivel: string | null;
  principal: boolean;
  ativo: boolean;
}

export interface CreatePrestadorRequest {
  pessoaId: number;
  codigo: string;
  tipoVinculo: PrestadorVinculo;
  status: PrestadorStatus;
  dataInicio: string | null;
  dataFim: string | null;
  valorHora: number | null;
  observacoes: string | null;
  mecanicamenteEspecializado: boolean;
  matricula: string | null;
  nivelMecanico: string | null;
  atividades: CreatePrestadorAtividadeRequest[];
}

export type UpdatePrestadorRequest = CreatePrestadorRequest;
