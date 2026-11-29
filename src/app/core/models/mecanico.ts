// ============================================================
// MECÂNICO — interfaces de resposta e requisição
// Baseadas em MecanicoResponseDTO / MecanicoRequestDTO (backend)
// ============================================================


// ---- Response: entidade principal ----
export interface Mecanico {
  id: number;
  prestadorId?: number;
  matricula?: string | null;
  nivel: string | null;
  dataAdmissao: string | null;
  observacoes: string | null;
  createdAt?: string;
  updatedAt?: string | null;
  // Compatibilidade legado (antes da unificação em Prestador)
  codigo?: string;
  nome?: string;
  sobrenome?: string | null;
  nomeSocial?: string | null;
  documentoPrincipal?: string;
  tipoDocumento?: number;
  dataNascimento?: string | null;
  dataDemissao?: string | null;
  status?: string;
  especialidadePrincipalId?: number | null;
  valorHora?: number;
  cargaHorariaSemanal?: number;
}

// ---- Requests ----

export interface CreateMecanicoRequest {
  codigo: string;
  nome: string;
  sobrenome: string | null;
  nomeSocial: string | null;
  documentoPrincipal: string;
  tipoDocumento: number;
  dataNascimento: string | null;
  dataAdmissao: string;
  dataDemissao: string | null;
  status: string;
  especialidadePrincipalId: number | null;
  nivel: string;
  valorHora: number;
  cargaHorariaSemanal: number;
  observacoes: string | null;
}

export type UpdateMecanicoRequest = CreateMecanicoRequest;


