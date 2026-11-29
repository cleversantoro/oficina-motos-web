import { Injectable } from '@angular/core';
import { Veiculo, VeiculoHistoricoMecanico, VeiculoMarca, VeiculoModelo } from '../models';
import { ApiClientService, ApiQueryParams } from './api-client.service';
import { apiPaths } from './api-paths';

@Injectable({ providedIn: 'root' })
export class VeiculosService {
  constructor(private api: ApiClientService) {}

  list<T = Veiculo[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.veiculos.base, params);
  }

  listByCliente<T = Veiculo[]>(clienteId: number) {
    return this.api.list<T>(apiPaths.veiculos.base, { clienteId });
  }
  get<T = Veiculo>(id: string | number) {
    return this.api.getById<T>(apiPaths.veiculos.base, id);
  }
  historicoMecanicos<T = VeiculoHistoricoMecanico[]>(id: string | number) {
    return this.api.list<T>(apiPaths.veiculos.historicoMecanicos(id));
  }
  create<T = Veiculo, B = unknown>(body: B) {
    return this.api.create<T, B>(apiPaths.veiculos.base, body);
  }
  update<T = Veiculo, B = unknown>(id: string | number, body: B) {
    return this.api.update<T, B>(apiPaths.veiculos.base, id, body);
  }
  delete(id: string | number) {
    return this.api.remove(apiPaths.veiculos.base, id);
  }

  marcas<T = VeiculoMarca[]>() {
    return this.api.list<T>(apiPaths.veiculos.marcas);
  }
  modelos<T = VeiculoModelo[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.veiculos.modelos, params);
  }
}
