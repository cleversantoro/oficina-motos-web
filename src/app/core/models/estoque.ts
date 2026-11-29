// ============================================================
// ESTOQUE — interfaces de resposta e requisição (Schema v2)
// Alinhadas a EstoquePecaResponseDTO / CreateEstoquePecaDTO
// ============================================================

// ---- Response: sub-recursos ----

export interface EstoqueCategoria {
  id: number;
  nome: string;
  descricao: string | null;
  categoriaPaiId?: number | null;
  ativo?: boolean;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface EstoqueFabricante {
  id: number;
  nome: string;
  documento?: string | null;
  website?: string | null;
  ativo?: boolean;
  createdAt?: string;
  updatedAt?: string | null;
  // Compatibilidade legado
  cnpj?: string | null;
  contato?: string | null;
}

export interface EstoqueLocalizacao {
  id: number;
  codigo?: string;
  nome?: string;
  descricao: string | null;
  ativo?: boolean;
  createdAt?: string;
  updatedAt?: string | null;
  // Compatibilidade legado
  corredor?: string | null;
  prateleira?: string | null;
}

export interface EstoqueMovimentacao {
  id: number;
  pecaId: number;
  tipo: string;
  quantidade: number;
  custoUnitario?: number | null;
  origemTipo?: string | null;
  origemId?: number | null;
  observacao?: string | null;
  usuarioId?: number | null;
  createdAt?: string;
  updatedAt?: string | null;
  // Compatibilidade legado / UI
  referencia?: string | null;
  dataMovimentacao: string;
  usuario?: string | null;
}

export interface EstoquePecaAnexo {
  id: number;
  pecaId: number;
  nome: string | null;
  tipo: string | null;
  url: string | null;
  observacao: string | null;
  createdAt?: string;
  updatedAt?: string | null;
  dataUpload?: string | null;
}

export interface EstoquePecaFornecedor {
  id: number;
  pecaId: number;
  fornecedorId: number;
  codigoFornecedor?: string | null;
  precoCusto?: number | null;
  prazoEntregaDias?: number | null;
  principal?: boolean;
  createdAt?: string;
  updatedAt?: string | null;
  // Compatibilidade legado
  preco?: number | null;
  prazoEntrega?: number | null;
  observacao?: string | null;
}

export interface EstoquePecaHistorico {
  id: number;
  pecaId: number;
  acao?: string;
  campo: string | null;
  valorAnterior?: string | null;
  valorNovo: string | null;
  usuarioId?: number | null;
  createdAt?: string;
  // Compatibilidade legado
  dataAlteracao?: string;
  usuario?: string | null;
  valorAntigo?: string | null;
}

// ---- Response: entidade principal ----

export interface EstoquePeca {
  id: number;
  fabricanteId: number | null;
  fabricante?: EstoqueFabricante | null;
  categoriaId: number | null;
  categoria?: EstoqueCategoria | null;
  localizacaoId: number | null;
  localizacao?: EstoqueLocalizacao | null;
  codigo: string;
  codigoBarras?: string | null;
  codigoBarra?: string | null;
  nome: string;
  descricao: string;
  unidade: string;
  quantidadeEstoque: number;
  estoqueMinimo: number;
  estoqueMaximo: number | null;
  custoMedio: number;
  precoVenda: number;
  ativo?: boolean;
  createdAt?: string;
  updatedAt?: string | null;
}

// ---- Requests ----

export interface CreateEstoqueCategoriaRequest {
  nome: string;
  descricao: string | null;
  categoriaPaiId?: number | null;
  ativo?: boolean;
}
export type UpdateEstoqueCategoriaRequest = CreateEstoqueCategoriaRequest;

export interface CreateEstoqueFabricanteRequest {
  nome: string;
  documento?: string | null;
  website?: string | null;
  ativo?: boolean;
  cnpj?: string | null;
  contato?: string | null;
}
export type UpdateEstoqueFabricanteRequest = CreateEstoqueFabricanteRequest;

export interface CreateEstoqueLocalizacaoRequest {
  codigo?: string;
  nome?: string;
  descricao: string | null;
  ativo?: boolean;
  corredor?: string | null;
  prateleira?: string | null;
}
export type UpdateEstoqueLocalizacaoRequest = CreateEstoqueLocalizacaoRequest;

export interface CreateEstoquePecaRequest {
  codigo: string;
  codigoBarras?: string | null;
  nome?: string;
  descricao: string;
  fabricanteId: number | null;
  categoriaId: number | null;
  localizacaoId: number | null;
  unidade: string;
  quantidadeEstoque?: number;
  estoqueMinimo: number;
  estoqueMaximo: number | null;
  custoMedio?: number;
  precoVenda?: number;
  ativo?: boolean;
  // Compatibilidade temporária
  precoUnitario?: number;
  quantidade?: number;
  status?: string;
  observacoes?: string | null;
}
export type UpdateEstoquePecaRequest = CreateEstoquePecaRequest;

export interface CreateEstoqueMovimentacaoRequest {
  pecaId: number;
  tipo: string;
  quantidade: number;
  custoUnitario?: number | null;
  origemTipo?: string | null;
  origemId?: number | null;
  observacao?: string | null;
  usuarioId?: number | null;
  // Compatibilidade temporária
  referencia?: string | null;
  usuario?: string | null;
}
export type UpdateEstoqueMovimentacaoRequest = CreateEstoqueMovimentacaoRequest;

export interface CreateEstoquePecaAnexoRequest {
  pecaId: number;
  nome: string | null;
  tipo: string | null;
  url: string | null;
  observacao: string | null;
}
export type UpdateEstoquePecaAnexoRequest = CreateEstoquePecaAnexoRequest;

export interface CreateEstoquePecaFornecedorRequest {
  pecaId: number;
  fornecedorId: number;
  codigoFornecedor?: string | null;
  precoCusto?: number | null;
  prazoEntregaDias?: number | null;
  principal?: boolean;
  preco?: number | null;
  prazoEntrega?: number | null;
  observacao?: string | null;
}
export type UpdateEstoquePecaFornecedorRequest = CreateEstoquePecaFornecedorRequest;

export interface CreateEstoquePecaHistoricoRequest {
  pecaId: number;
  acao?: string;
  campo: string | null;
  valorAnterior?: string | null;
  valorNovo: string | null;
  usuarioId?: number | null;
  dataAlteracao?: string;
  usuario?: string | null;
  valorAntigo?: string | null;
}
export type UpdateEstoquePecaHistoricoRequest = CreateEstoquePecaHistoricoRequest;
