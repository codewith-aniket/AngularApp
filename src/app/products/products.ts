import { Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Product, ProductService } from './product.service';

@Component({
  selector: 'app-products',
  imports: [CurrencyPipe], // pipes and other components used in the template must be listed here
  templateUrl: './products.html',
  styleUrl: './products.css',
})
export class Products implements OnInit {
  private readonly productService = inject(ProductService);

  protected readonly products = signal<Product[]>([]);
  protected readonly inStockOnly = signal(false);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  protected toggleInStock(checked: boolean): void {
    this.inStockOnly.set(checked);
    this.load(); // ask the server again with the new filter
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set(null);

    this.productService.getAll(this.inStockOnly()).subscribe({
      next: (items) => {
        this.products.set(items);
        this.loading.set(false);
      },
      error: (err) => {
        console.error(err);
        this.error.set('Could not load products. Is the ASP.NET Core server running?');
        this.loading.set(false);
      },
    });
  }
}
