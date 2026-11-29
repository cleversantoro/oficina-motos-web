import { Injectable } from '@angular/core';
import {
  EstoqueCategoria,
  EstoqueFabricante,
  EstoqueLocalizacao,
  EstoqueMovimentacao,
  EstoquePeca,
  EstoquePecaAnexo,
  EstoquePecaFornecedor,
  EstoquePecaHistorico,
} from '../models';
import { ApiClientService, ApiQueryParams } from './api-client.service';
import { apiPaths } from './api-paths';

@Injectable({ providedIn: 'root' })
export class EstoqueService {
  constructor(private api: ApiClientService) {}

  pecas<T = EstoquePeca[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.estoque.pecas, params);
  }
  getPeca<T = EstoquePeca>(id: string | number) {
    return this.api.getById<T>(apiPaths.estoque.pecas, id);
  }
  criarPeca<T = EstoquePeca, B = unknown>(body: B) {
    return this.api.create<T, B>(apiPaths.estoque.pecas, body);
  }
  atualizarPeca<T = EstoquePeca, B = unknown>(id: string | number, body: B) {
    return this.api.update<T, B>(apiPaths.estoque.pecas, id, body);
  }
  removerPeca(id: string | number) {
    return this.api.remove(apiPaths.estoque.pecas, id);
  }

  categorias<T = EstoqueCategoria[]>() {
    return this.api.list<T>(apiPaths.estoque.categorias);
  }
  fabricantes<T = EstoqueFabricante[]>() {
    return this.api.list<T>(apiPaths.estoque.fabricantes);
  }
  localizacoes<T = EstoqueLocalizacao[]>() {
    return this.api.list<T>(apiPaths.estoque.localizacoes);
  }

  movimentar<T = EstoqueMovimentacao, B = unknown>(body: B) {
    return this.api.create<T, B>(apiPaths.estoque.movimentacoes, body);
  }
  listarMovimentacoes<T = EstoqueMovimentacao[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.estoque.movimentacoes, params);
  }
  anexos<T = EstoquePecaAnexo[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.estoque.anexos, params);
  }
  fornecedores<T = EstoquePecaFornecedor[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.estoque.fornecedores, params);
  }
  vincularFornecedor<T = EstoquePecaFornecedor, B = unknown>(body: B) {
    return this.api.create<T, B>(apiPaths.estoque.fornecedores, body);
  }
  historicos<T = EstoquePecaHistorico[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.estoque.historicos, params);
  }
}
