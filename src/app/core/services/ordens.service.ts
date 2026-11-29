import { Injectable } from '@angular/core';
import { ApiClientService, ApiQueryParams } from './api-client.service';
import { apiPaths } from './api-paths';
import {
  CreateOrdemServicoItemRequest,
  CreateOrdemServicoPagamentoRequest,
  CreateOrdemServicoRequest,
  OrdemServico,
  OrdemServicoAnexo,
  OrdemServicoAvaliacao,
  OrdemServicoChecklist,
  OrdemServicoHistorico,
  OrdemServicoItem,
  OrdemServicoObservacao,
  OrdemServicoPagamento,
  UpdateOrdemServicoRequest,
} from '../models';

@Injectable({ providedIn: 'root' })
export class OrdensService {
  constructor(private api: ApiClientService) {}

  list<T = OrdemServico[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.ordens.base, params);
  }
  getAll<T = OrdemServico>(params?: ApiQueryParams) {
    return this.list<T>(params);
  }
  get<T = OrdemServico>(id: string | number) {
    return this.api.getById<T>(apiPaths.ordens.base, id);
  }
  downloadPdf(id: string | number) {
    return this.api.downloadBlob(apiPaths.ordens.pdf(id));
  }
  exportarCsv() {
    return this.api.downloadBlob(apiPaths.ordens.exportarCsv);
  }
  agenda<T = OrdemServico[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.ordens.agenda, params);
  }
  create<T = OrdemServico, B = CreateOrdemServicoRequest>(body: B) {
    return this.api.create<T, B>(apiPaths.ordens.base, body);
  }
  update<T = OrdemServico, B = UpdateOrdemServicoRequest>(id: string | number, body: B) {
    return this.api.update<T, B>(apiPaths.ordens.base, id, body);
  }
  changeStatus<T = OrdemServico>(
    id: string | number,
    status: string,
    body?: Partial<UpdateOrdemServicoRequest>,
  ) {
    return this.api.update<T, Partial<UpdateOrdemServicoRequest>>(apiPaths.ordens.base, id, {
      ...body,
      status,
    });
  }
  delete(id: string | number) {
    return this.api.remove(apiPaths.ordens.base, id);
  }

  pagamentos<T = OrdemServicoPagamento[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.ordens.pagamentos, params);
  }
  addPagamento<T = OrdemServicoPagamento, B = CreateOrdemServicoPagamentoRequest>(body: B) {
    return this.api.create<T, B>(apiPaths.ordens.pagamentos, body);
  }
  observacoes<T = OrdemServicoObservacao[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.ordens.observacoes, params);
  }
  itens<T = OrdemServicoItem[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.ordens.itens, params);
  }
  addItem<T = OrdemServicoItem, B = CreateOrdemServicoItemRequest>(body: B) {
    return this.api.create<T, B>(apiPaths.ordens.itens, body);
  }
  deleteItem(itemId: string | number) {
    return this.api.remove(apiPaths.ordens.itens, itemId);
  }
  historicos<T = OrdemServicoHistorico[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.ordens.historicos, params);
  }
  checklists<T = OrdemServicoChecklist[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.ordens.checklists, params);
  }
  avaliacoes<T = OrdemServicoAvaliacao[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.ordens.avaliacoes, params);
  }
  anexos<T = OrdemServicoAnexo[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.ordens.anexos, params);
  }
}
