import { Injectable } from '@angular/core';
import { Mecanico } from '../models';
import { ApiClientService, ApiQueryParams } from './api-client.service';
import { apiPaths } from './api-paths';

@Injectable({ providedIn: 'root' })
export class MecanicosService {
  constructor(private api: ApiClientService) {}

  list<T = Mecanico[]>(params?: ApiQueryParams) {
    return this.api.list<T>(apiPaths.mecanicos.base, params);
  }

  getAll<T = Mecanico[]>() {
    return this.api.list<T>(apiPaths.mecanicos.base);
  }
  get<T = Mecanico>(id: string | number) {
    return this.api.getById<T>(apiPaths.mecanicos.base, id);
  }
  create<T = Mecanico, B = unknown>(body: B) {
    return this.api.create<T, B>(apiPaths.mecanicos.base, body);
  }
  update<T = Mecanico, B = unknown>(id: string | number, body: B) {
    return this.api.update<T, B>(apiPaths.mecanicos.base, id, body);
  }
  delete(id: string | number) {
    return this.api.remove(apiPaths.mecanicos.base, id);
  }

}
