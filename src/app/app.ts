import { Component, inject, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Products } from './products/products';

// Mirrors the C# WeatherForecast class on the server (JSON is camelCase by default).
interface WeatherForecast {
  date: string;
  temperatureC: number;
  temperatureF: number;
  summary: string;
}

@Component({
  selector: 'app-root',
  imports: [Products], // lets app.html use <app-products />
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  // inject() is the modern way to get a service (instead of constructor params).
  private readonly http = inject(HttpClient);

  // Signals hold UI state. When one changes, only the parts of the template that read it update.
  protected readonly forecasts = signal<WeatherForecast[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.getForecasts();
  }

  protected getForecasts(): void {
    this.loading.set(true);
    this.error.set(null);

    // Relative URL: in dev the proxy forwards it to ASP.NET Core;
    // in production both are served from the same origin, so it just works.
    this.http.get<WeatherForecast[]>('/weatherforecast').subscribe({
      next: (result) => {
        this.forecasts.set(result);
        this.loading.set(false);
      },
      error: (err) => {
        console.error(err);
        this.error.set('Could not reach the API. Is the ASP.NET Core server running?');
        this.loading.set(false);
      },
    });
  }
}
