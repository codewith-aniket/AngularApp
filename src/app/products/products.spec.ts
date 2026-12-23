import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Products } from './products';

const sample = [
  { id: 1, name: 'Mechanical Keyboard', category: 'Accessories', price: 89.99, inStock: true },
  { id: 3, name: 'USB-C Dock', category: 'Accessories', price: 129.5, inStock: false },
];

describe('Products', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Products],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('shows products returned by the API', async () => {
    const fixture = TestBed.createComponent(Products);
    const http = TestBed.inject(HttpTestingController);

    fixture.detectChanges();
    http.expectOne('/api/products').flush(sample);
    await fixture.whenStable();

    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Mechanical Keyboard');
    expect(text).toContain('Out of stock');
  });

  it('asks the server for in-stock items when the filter is ticked', async () => {
    const fixture = TestBed.createComponent(Products);
    const http = TestBed.inject(HttpTestingController);

    fixture.detectChanges();
    http.expectOne('/api/products').flush(sample);
    await fixture.whenStable();

    const checkbox = (fixture.nativeElement as HTMLElement).querySelector(
      'input[type=checkbox]',
    ) as HTMLInputElement;
    checkbox.checked = true;
    checkbox.dispatchEvent(new Event('change'));

    http.expectOne('/api/products?inStock=true').flush([sample[0]]);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent).not.toContain('USB-C Dock');
  });

  it('shows an error message when the API fails', async () => {
    const fixture = TestBed.createComponent(Products);
    const http = TestBed.inject(HttpTestingController);

    fixture.detectChanges();
    http.expectOne('/api/products').error(new ProgressEvent('error'));
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Could not load products');
  });
});
