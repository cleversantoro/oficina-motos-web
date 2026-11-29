import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { routes } from '../../../../app.routes';
import { OrdemServico } from '../../../../core/models';
import { OrdensService } from '../../../../core/services/ordens.service';
import { Toast } from '../../../../shared/services/toast';
import { OsAgendaComponent } from './os-agenda';

describe('OsAgendaComponent', () => {
  let fixture: ComponentFixture<OsAgendaComponent>;
  let component: OsAgendaComponent;

  const ordensMock: OrdemServico[] = [
    {
      id: 10,
      clienteId: 1,
      mecanicoId: 2,
      veiculoId: 3,
      descricaoProblema: 'Revisão 10.000 km',
      status: 'Aberta',
      dataAbertura: '2026-12-01T09:00:00Z',
      dataConclusao: null,
      itens: [],
      observacoes: [],
      pagamentos: [],
    },
    {
      id: 11,
      clienteId: 2,
      mecanicoId: 2,
      veiculoId: 4,
      descricaoProblema: 'Troca de kit relação',
      status: 'EmAndamento',
      dataAbertura: '2026-12-01T14:00:00Z',
      dataConclusao: null,
      itens: [],
      observacoes: [],
      pagamentos: [],
    },
    {
      id: 12,
      clienteId: 3,
      mecanicoId: 1,
      veiculoId: 5,
      descricaoProblema: 'Troca de pastilha',
      status: 'AguardandoPeca',
      dataAbertura: '2026-12-05T10:00:00Z',
      dataConclusao: null,
      itens: [],
      observacoes: [],
      pagamentos: [],
    },
  ];

  const ordensServiceMock = {
    agenda: vi.fn(),
    exportarCsv: vi.fn(),
  };

  const routerMock = {
    navigate: vi.fn().mockResolvedValue(true),
  };

  const toastMock = {
    success: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    info: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    ordensServiceMock.agenda.mockReturnValue(of(ordensMock));
    ordensServiceMock.exportarCsv.mockReturnValue(of(new Blob(['Id;Numero'], { type: 'text/csv' })));

    await TestBed.configureTestingModule({
      imports: [OsAgendaComponent],
      providers: [
        provideNoopAnimations(),
        { provide: OrdensService, useValue: ordensServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: Toast, useValue: toastMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(OsAgendaComponent);
    component = fixture.componentInstance;
  });

  it('deve registrar a rota ordens/agenda antes de ordens/:id em app.routes.ts', () => {
    const mainRoute = routes.find((r) => r.path === '' && Array.isArray(r.children));
    expect(mainRoute).toBeTruthy();

    const children = mainRoute!.children!;
    const agendaIdx = children.findIndex((r) => r.path === 'ordens/agenda');
    const detalheIdx = children.findIndex((r) => r.path === 'ordens/:id');

    expect(agendaIdx).toBeGreaterThanOrEqual(0);
    expect(detalheIdx).toBeGreaterThan(agendaIdx);
  });

  it('deve carregar e agrupar as OS da agenda por data', () => {
    fixture.detectChanges();

    expect(ordensServiceMock.agenda).toHaveBeenCalledTimes(1);
    expect(component.grupos()).toHaveLength(2);
    expect(component.grupos()[0].dataIso).toBe('2026-12-01');
    expect(component.grupos()[0].itens).toHaveLength(2);
    expect(component.grupos()[1].dataIso).toBe('2026-12-05');
  });

  it('deve exibir estado de erro quando a API falhar', () => {
    ordensServiceMock.agenda.mockReturnValueOnce(throwError(() => new Error('500')));
    fixture.detectChanges();

    expect(component.error()).toBe('Não foi possível carregar a agenda de ordens de serviço.');
    expect(component.loading()).toBe(false);
  });

  it('deve navegar para o detalhe da OS e para a lista', () => {
    fixture.detectChanges();

    component.abrirDetalhe(10);
    expect(routerMock.navigate).toHaveBeenCalledWith(['/ordens', 10]);

    component.voltarParaLista();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/ordens']);
  });
});
