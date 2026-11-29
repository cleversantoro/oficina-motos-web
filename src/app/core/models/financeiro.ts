// ============================================================
// FINANCEIRO — interfaces de resposta e requisição
// Baseadas em FinanceiroResponseDTO / FinanceiroRequestDTO (backend)
// ============================================================

// ---- Response ----

export interface FinanceiroMetodoPagamento {
  id: number;
  nome: string;
  tipo?: string;
  ativo?: boolean;
  taxaPercentual?: number;
  taxaFixa?: number;
  descricao?: string | null;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface FinanceiroPagamento {
  id: number;
  contaPagarId?: number | null;
  contaReceberId?: number | null;
  metodoPagamentoId?: number | null;
  valor: number;
  dataPagamento: string | null;
  tipo?: string;
  status: string;
  referenciaExterna?: string | null;
  observacao: string | null;
  createdAt?: string;
  updatedAt?: string | null;
  // Compatibilidade legado
  ordemServicoId?: number | null;
  clienteId?: number | null;
  fornecedorId?: number | null;
  metodoId?: number | null;
}

export interface FinanceiroAnexo {
  id: number;
  pagamentoId: number | null;
  contaPagarId: number | null;
  contaReceberId: number | null;
  nome: string | null;
  tipo: string | null;
  url: string | null;
  observacao: string | null;
  createdAt?: string;
  updatedAt?: string | null;
  dataUpload?: string | null;
}

export interface FinanceiroContaPagar {
  id: number;
  fornecedorId: number | null;
  descricao: string;
  documento?: string | null;
  valorOriginal?: number;
  valorPago?: number;
  dataEmissao?: string | null;
  dataVencimento?: string;
  status: string;
  observacoes?: string | null;
  createdAt?: string;
  updatedAt?: string | null;
  // Compatibilidade UI/legado
  valor: number;
  vencimento: string;
  dataPagamento: string | null;
  metodoId: number | null;
  observacao: string | null;
}

export interface FinanceiroContaReceber {
  id: number;
  clienteId: number | null;
  ordemServicoId?: number | null;
  descricao: string;
  valorOriginal?: number;
  valorRecebido?: number;
  dataEmissao?: string | null;
  dataVencimento?: string;
  status: string;
  observacoes?: string | null;
  createdAt?: string;
  updatedAt?: string | null;
  // Compatibilidade UI/legado
  valor: number;
  vencimento: string;
  dataRecebimento: string | null;
  metodoId: number | null;
  observacao: string | null;
}

export interface FinanceiroHistorico {
  id: number;
  entidade: string;
  entidadeId: number;
  acao?: string;
  dadosAnteriores?: string | null;
  dadosNovos?: string | null;
  usuarioId?: number | null;
  createdAt?: string;
  updatedAt?: string | null;
  // Compatibilidade legado
  dataAlteracao?: string;
  usuario?: string | null;
  campo?: string | null;
  valorAntigo?: string | null;
  valorNovo?: string | null;
}

export interface FinanceiroLancamento {
  id: number;
  tipo: string;
  categoria?: string | null;
  descricao: string;
  valor: number;
  dataCompetencia?: string;
  dataLancamento: string;
  origemTipo?: string | null;
  origemId?: number | null;
  observacoes?: string | null;
  createdAt?: string;
  updatedAt?: string | null;
  // Compatibilidade legado
  referencia?: string | null;
  observacao?: string | null;
}

// ---- Requests ----

export interface CreateFinanceiroMetodoPagamentoRequest {
  nome: string;
  descricao: string | null;
}
export type UpdateFinanceiroMetodoPagamentoRequest = CreateFinanceiroMetodoPagamentoRequest;

export interface CreateFinanceiroPagamentoRequest {
  ordemServicoId: number | null;
  clienteId: number | null;
  fornecedorId: number | null;
  valor: number;
  status: string;
  dataPagamento: string | null;
  metodoId: number | null;
  observacao: string | null;
}
export type UpdateFinanceiroPagamentoRequest = CreateFinanceiroPagamentoRequest;

export interface CreateFinanceiroAnexoRequest {
  pagamentoId: number | null;
  contaPagarId: number | null;
  contaReceberId: number | null;
  nome: string | null;
  tipo: string | null;
  url: string | null;
  observacao: string | null;
  dataUpload: string | null;
}
export type UpdateFinanceiroAnexoRequest = CreateFinanceiroAnexoRequest;

export interface CreateFinanceiroContaPagarRequest {
  fornecedorId: number | null;
  descricao: string;
  valor: number;
  vencimento: string;
  status: string;
  dataPagamento: string | null;
  metodoId: number | null;
  observacao: string | null;
}
export type UpdateFinanceiroContaPagarRequest = CreateFinanceiroContaPagarRequest;

export interface CreateFinanceiroContaReceberRequest {
  clienteId: number | null;
  descricao: string;
  valor: number;
  vencimento: string;
  status: string;
  dataRecebimento: string | null;
  metodoId: number | null;
  observacao: string | null;
}
export type UpdateFinanceiroContaReceberRequest = CreateFinanceiroContaReceberRequest;

export interface CreateFinanceiroHistoricoRequest {
  entidade: string;
  entidadeId: number;
  dataAlteracao: string;
  usuario: string | null;
  campo: string | null;
  valorAntigo: string | null;
  valorNovo: string | null;
}
export type UpdateFinanceiroHistoricoRequest = CreateFinanceiroHistoricoRequest;

export interface CreateFinanceiroLancamentoRequest {
  tipo: string;
  descricao: string;
  valor: number;
  dataLancamento: string;
  referencia: string | null;
  observacao: string | null;
}
export type UpdateFinanceiroLancamentoRequest = CreateFinanceiroLancamentoRequest;

// ---- Baixa de Contas (US-024) ----

export type BaixaContaTipo = 'PAGAR' | 'RECEBER';

export interface BaixaContaAlvo {
  id: number;
  tipo: BaixaContaTipo;
  descricao: string;
  valor: number;
  vencimento: string;
  metodoId: number | null;
  parceiroNome?: string;
  observacao?: string | null;
}

export interface CreateContaPagarPagamentoRequest {
  contaPagarId: number;
  dataPagamento: string;
  valorPago: number;
  metodoId: number;
  observacao: string | null;
}

export interface ContaPagarPagamentoResponse {
  contaPagarId: number;
  pagamentoId: number;
  valorPago: number;
  saldoResidual: number;
  baixaIntegral: boolean;
  conta: FinanceiroContaPagar;
}

export interface CreateContaReceberPagamentoRequest {
  contaReceberId: number;
  dataPagamento: string;
  valorPago: number;
  metodoId: number;
  observacao: string | null;
}

export interface ContaReceberPagamentoResponse {
  contaReceberId: number;
  pagamentoId: number;
  valorPago: number;
  saldoResidual: number;
  baixaIntegral: boolean;
  conta: FinanceiroContaReceber;
}
