import { TestBed } from '@angular/core/testing';
import { afterEach, expect, it, vi } from 'vitest';

import { App } from './app';

afterEach(() => vi.unstubAllGlobals());

it('muestra el directorio recibido de la API', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(Response.json([{ id: 1, nombre: 'La Esquina', slug: 'la-esquina' }])),
  );
  const fixture = TestBed.createComponent(App);
  fixture.detectChanges();
  await fixture.whenStable();
  await vi.waitFor(() => {
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('La Esquina');
  });
});
