// ============================================================
// ORDEM DE SERVIÇO — interfaces de resposta e requisição (Schema v2)
// Alinhadas a OrdemServicoResponseDTO / CreateOrdemServicoDTO
// ============================================================

// ---- Response: sub-recursos ----

export interface OrdemServicoAnexo {
  id: number;
  ordemServicoId: number;
  nome: string | null;
  tipo: string | null;
  url: string | null;
  observacao: string | null;
  createdAt?: string;
  updatedAt?: string | null;
  dataUpload?: string | null;
}

export interface OrdemServicoAvaliacao {
  id: number;
  ordemServicoId: number;
  clienteId?: number;
  nota: number;
  comentario: string | null;
  dataAvaliacao?: string;
  usuario?: string | null;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface OrdemServicoChecklist {
  id: number;
  ordemServicoId: number;
  responsavelPrestadorId?: number | null;
  item: string;
  categoria?: string | null;
  status?: string;
  realizado?: boolean;
  observacao: string | null;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface OrdemServicoItem {
  id: number;
  ordemServicoId: number;
  pecaId: number | null;
  atividadeProfissionalId?: number | null;
  prestadorId?: number | null;
  status?: string;
  tipo?: string;
  descricao: string;
  quantidade: number;
  valorUnitario: number;
  desconto?: number;
  total: number;
  observacoes?: string | null;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface OrdemServicoObservacao {
  id: number;
  ordemServicoId: number;
  usuarioId?: number | null;
  usuario?: string | { id: number; nome: string; login?: string } | null;
  texto: string;
  tipo?: string;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface OrdemServicoHistorico {
  id: number;
  ordemServicoId: number;
  usuarioId?: number | null;
  dataAlteracao: string;
  usuario?: string | null;
  campo: string | null;
  valorAntigo: string | null;
  valorNovo: string | null;
  createdAt?: string;
  updatedAt?: string | null;
}

export interface OrdemServicoPagamento {
  id: number;
  ordemServicoId: number;
  valor: number;
  status: string;
  dataPagamento: string | null;
  metodo: string | null;
  observacao: string | null;
  statusOrdemServico?: string;
  createdAt?: string;
}

// ---- Response: entidade principal ----

export interface OrdemServico {
  id: number;
  numero?: number;
  clienteId: number;
  veiculoId: number | null;
  descricaoProblema: string;
  diagnostico?: string | null;
  status: string;
  prioridade?: string;
  dataAbertura: string;
  previsaoEntrega?: string | null;
  dataConclusao: string | null;
  valorPecas?: number;
  valorServicos?: number;
  desconto?: number;
  valorTotal?: number;
  createdAt?: string;
  updatedAt?: string | null;
  // Sub-recursos / compatibilidade UI
  mecanicoId?: number | null;
  anexos?: OrdemServicoAnexo[];
  avaliacoes?: OrdemServicoAvaliacao[];
  checklists?: OrdemServicoChecklist[];
  itens: OrdemServicoItem[];
  observacoes: OrdemServicoObservacao[];
  listaObservacoes?: OrdemServicoObservacao[];
  historico?: OrdemServicoHistorico[];
  pagamentos: OrdemServicoPagamento[];
}

export const OS_STATUS_TRANSITIONS: Record<string, string[]> = {
  Aberta: ['EmAndamento', 'Cancelada'],
  EmAndamento: ['AguardandoPeca', 'Concluida', 'Cancelada'],
  AguardandoPeca: ['EmAndamento', 'Cancelada'],
  Pendente: ['EmAndamento', 'Cancelada'],
  Concluida: [],
  Cancelada: [],
};

export const OS_STATUS_LABELS: Record<string, string> = {
  Aberta: 'Aberta',
  EmAndamento: 'Em Andamento',
  AguardandoPeca: 'Aguardando Peça',
  Pendente: 'Pendente',
  Concluida: 'Concluída',
  Cancelada: 'Cancelada',
};

export const OS_STATUS_SEVERITIES: Record<string, 'info' | 'warn' | 'success' | 'danger' | 'secondary'> = {
  Aberta: 'info',
  EmAndamento: 'warn',
  AguardandoPeca: 'secondary',
  Pendente: 'secondary',
  Concluida: 'success',
  Cancelada: 'danger',
};

// ---- Requests ----

export interface CreateOrdemServicoRequest {
  numero?: number;
  clienteId: number;
  veiculoId: number | null;
  mecanicoId?: number | null;
  descricaoProblema: string;
  diagnostico?: string | null;
  status: string;
  prioridade?: string;
  dataAbertura: string | null;
  previsaoEntrega?: string | null;
  dataConclusao: string | null;
  desconto?: number;
  observacoes?: string | null;
}
export type UpdateOrdemServicoRequest = CreateOrdemServicoRequest;

export interface CreateOrdemServicoAnexoRequest {
  ordemServicoId: number;
  nome: string | null;
  tipo: string | null;
  url: string | null;
  observacao: string | null;
}
export type UpdateOrdemServicoAnexoRequest = CreateOrdemServicoAnexoRequest;

export interface CreateOrdemServicoAvaliacaoRequest {
  ordemServicoId: number;
  clienteId?: number;
  nota: number;
  comentario: string | null;
  usuario?: string | null;
}
export type UpdateOrdemServicoAvaliacaoRequest = CreateOrdemServicoAvaliacaoRequest;

export interface CreateOrdemServicoChecklistRequest {
  ordemServicoId: number;
  responsavelPrestadorId?: number | null;
  item: string;
  categoria?: string | null;
  status?: string;
  realizado?: boolean;
  observacao: string | null;
}
export type UpdateOrdemServicoChecklistRequest = CreateOrdemServicoChecklistRequest;

export interface CreateOrdemServicoItemRequest {
  ordemServicoId: number;
  pecaId: number | null;
  atividadeProfissionalId?: number | null;
  prestadorId?: number | null;
  status?: string;
  tipo?: string;
  descricao: string;
  quantidade: number;
  valorUnitario: number;
  desconto?: number;
  observacoes?: string | null;
}
export type UpdateOrdemServicoItemRequest = CreateOrdemServicoItemRequest;

export interface CreateOrdemServicoObservacaoRequest {
  ordemServicoId: number;
  usuarioId?: number | null;
  usuario?: string | null;
  texto: string;
  tipo?: string;
}
export type UpdateOrdemServicoObservacaoRequest = CreateOrdemServicoObservacaoRequest;

export interface CreateOrdemServicoHistoricoRequest {
  ordemServicoId: number;
  usuarioId?: number | null;
  dataAlteracao: string;
  usuario?: string | null;
  campo: string | null;
  valorAntigo: string | null;
  valorNovo: string | null;
}
export type UpdateOrdemServicoHistoricoRequest = CreateOrdemServicoHistoricoRequest;

export interface CreateOrdemServicoPagamentoRequest {
  ordemServicoId: number;
  valor: number;
  status?: string;
  dataPagamento: string | null;
  metodo: string | null;
  observacao: string | null;
}
export type UpdateOrdemServicoPagamentoRequest = CreateOrdemServicoPagamentoRequest;
