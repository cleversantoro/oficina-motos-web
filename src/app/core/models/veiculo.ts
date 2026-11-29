// ============================================================
// VEÍCULO — interfaces de resposta e requisição (Schema v2)
// Alinhadas a VeiculoResponseDTO / CreateVeiculoDTO
// ============================================================

// ---- Response ----

export interface VeiculoMarca {
  id: number;
  nome: string;
  ativo?: boolean;
  createdAt?: string;
  updatedAt?: string | null;
  // Compatibilidade legado
  pais?: string | null;
}

export interface VeiculoModelo {
  id: number;
  marcaId: number;
  nome: string;
  cilindrada?: number | null;
  ativo?: boolean;
  createdAt?: string;
  updatedAt?: string | null;
  // Compatibilidade legado
  anoInicio?: number | null;
  anoFim?: number | null;
}

export interface Veiculo {
  id: number;
  clienteId: number;
  marcaId?: number | null;
  marca?: VeiculoMarca | null;
  modeloId: number | null;
  modelo?: VeiculoModelo | null;
  codigo?: string | null;
  placa: string;
  renavam: string | null;
  chassi: string | null;
  anoFabricacao: number | null;
  anoModelo: number | null;
  cor: string | null;
  combustivel: string | null;
  quilometragem: number | string | null;
  observacoes?: string | null;
  ativo: boolean;
  createdAt?: string;
  updatedAt?: string | null;
  // Compatibilidade legado
  observacao?: string | null;
  proximoKmRevisao?: number | null;
  principal?: boolean;
}

export interface VeiculoHistoricoMecanico {
  veiculoId: number;
  ordemServicoId: number;
  numeroOs: number;
  dataAbertura: string;
  statusOs: string;
  itemDescricao: string;
  prestadorId: number;
  prestadorCodigo: string;
  mecanicoNome: string;
  mecanicoMatricula: string | null;
  mecanicoNivel: string | null;
}

// ---- Requests ----

export interface CreateVeiculoRequest {
  clienteId: number;
  marcaId?: number | null;
  modeloId: number | null;
  codigo?: string | null;
  placa: string;
  renavam: string | null;
  chassi: string | null;
  anoFabricacao: number | null;
  anoModelo: number | null;
  cor: string | null;
  combustivel: string | null;
  quilometragem: number | string | null;
  observacoes?: string | null;
  ativo: boolean;
  // Compatibilidade legado
  observacao?: string | null;
  proximoKmRevisao?: number | null;
  principal?: boolean;
}
export type UpdateVeiculoRequest = CreateVeiculoRequest;

export interface CreateVeiculoMarcaRequest {
  nome: string;
  ativo?: boolean;
  pais?: string | null;
}
export type UpdateVeiculoMarcaRequest = CreateVeiculoMarcaRequest;

export interface CreateVeiculoModeloRequest {
  marcaId: number;
  nome: string;
  cilindrada?: number | null;
  ativo?: boolean;
  anoInicio?: number | null;
  anoFim?: number | null;
}
export type UpdateVeiculoModeloRequest = CreateVeiculoModeloRequest;
