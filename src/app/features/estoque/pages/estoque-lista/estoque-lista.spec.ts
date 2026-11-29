import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EstoqueListaComponent } from './estoque-lista';
import { EstoqueService } from '../../../../core/services/estoque.service';
import { AuthService } from '../../../../core/auth/auth.service';
import { Confirmation } from '../../../../shared/services/confirmation';
import { Toast } from '../../../../shared/services/toast';

describe('EstoqueListaComponent', () => {
  let fixture: ComponentFixture<EstoqueListaComponent>;
  let component: EstoqueListaComponent;

  const mockPecas = [
    {
      id: 1,
      codigo: 'PEC-001',
      nome: 'Filtro de Óleo',
      descricao: 'Filtro de Óleo',
      fabricanteId: 10,
      categoriaId: 1,
      localizacaoId: 20,
      precoVenda: 45,
      custoMedio: 28,
      quantidadeEstoque: 2,
      estoqueMinimo: 5,
      estoqueMaximo: 30,
      unidade: 'UN',
      ativo: true,
    },
    {
      id: 2,
      codigo: 'PEC-002',
      nome: 'Vela de Ignição Iridium',
      descricao: 'Vela de Ignição Iridium',
      fabricanteId: 10,
      categoriaId: 1,
      localizacaoId: 20,
      precoVenda: 85,
      custoMedio: 55,
      quantidadeEstoque: 5,
      estoqueMinimo: 5,
      estoqueMaximo: 30,
      unidade: 'UN',
      ativo: true,
    },
  ];

  const estoqueServiceMock = {
    pecas: vi.fn().mockReturnValue(of(mockPecas)),
    categorias: vi.fn().mockReturnValue(of([{ id: 1, nome: 'Motor', descricao: null }])),
    fabricantes: vi.fn().mockReturnValue(of([{ id: 10, nome: 'NGK', cnpj: null, contato: null }])),
    localizacoes: vi.fn().mockReturnValue(of([{ id: 20, descricao: 'Prat. A1', corredor: 'A', prateleira: '1' }])),
    removerPeca: vi.fn().mockReturnValue(of(undefined)),
  };

  const authServiceMock = {
    currentRole: vi.fn().mockReturnValue('Admin'),
  };

  beforeEach(async () => {
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      imports: [EstoqueListaComponent],
      providers: [
        provideRouter([]),
        { provide: EstoqueService, useValue: estoqueServiceMock },
        { provide: AuthService, useValue: authServiceMock },
        { provide: Confirmation, useValue: { confirmDelete: vi.fn().mockResolvedValue(true) } },
        { provide: Toast, useValue: { success: vi.fn(), error: vi.fn() } },
      ],
    })
      .overrideComponent(EstoqueListaComponent, {
        set: {
          providers: [{ provide: EstoqueService, useValue: estoqueServiceMock }],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(EstoqueListaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('deve exibir badge de estoque crítico apenas quando quantidade < estoqueMinimo (T-018.4)', () => {
    expect(component.isCritico(mockPecas[0])).toBe(true); // 2 < 5
    expect(component.isCritico(mockPecas[1])).toBe(false); // 5 < 5 é falso

    const badges = fixture.nativeElement.querySelectorAll('.badge-critico');
    expect(badges.length).toBe(1);
    expect(badges[0].textContent.trim()).toBe('Crítico');
  });

  it('deve possuir botão + Nova peça com link para /estoque/novo (T-018.2)', () => {
    const ctaBtn = fixture.nativeElement.querySelector('button.cta.primary');
    expect(ctaBtn).toBeTruthy();
    expect(ctaBtn.getAttribute('routerlink')).toBe('/estoque/novo');
  });

  it('deve possuir links para o detalhe da peça /estoque/:id (T-019.5)', () => {
    const prodLinks = fixture.nativeElement.querySelectorAll('a.prod-link');
    expect(prodLinks.length).toBe(2);
    expect(prodLinks[0].getAttribute('href')).toBe('/estoque/1');
  });

  it('deve filtrar itens por categoria, fabricante e status de estoque baixo', () => {
    component.toggleCategoria(1);
    expect(component.filtered.length).toBe(2);

    component.toggleStatusFiltro(component.statusFiltros[0]);
    expect(component.filtered.length).toBe(1);
    expect(component.filtered[0].id).toBe(1);

    component.toggleStatusFiltro(component.statusFiltros[0]);
    component.toggleFabricante(999);
    expect(component.filtered.length).toBe(0);
  });
});

