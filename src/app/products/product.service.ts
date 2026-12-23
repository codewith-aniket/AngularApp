import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

// Mirrors the C# `Product` record on the server (JSON property names are camelCase).
export interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  inStock: boolean;
}

// A service holds logic that is not about display: here, talking to the API.
// providedIn: 'root' means one shared instance for the whole app, created on first use.
@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/products';

  getAll(inStockOnly = false): Observable<Product[]> {
    // Only add ?inStock=true when the filter is on. HttpParams builds the query string safely.
    const params = inStockOnly ? new HttpParams().set('inStock', true) : new HttpParams();
    return this.http.get<Product[]>(this.baseUrl, { params });
  }

  getById(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/${id}`);
  }
}
