# ASP.NET Core + Angular: Learning Guide

This project follows Microsoft's "Create an ASP.NET Core app with Angular" tutorial.
Targets: **.NET 10**, **Angular 22**, Node 20+.

## 1. The big picture

Two separate projects in one solution:

```
AngularApp1.sln
├── AngularApp1.Server/        <- ASP.NET Core Web API (C#)  = the BACKEND
└── angularapp1.client/        <- Angular app (TypeScript)   = the FRONTEND
```

| Concern            | Backend (C#)                        | Frontend (Angular)                  |
|--------------------|-------------------------------------|-------------------------------------|
| Job                | Data, rules, security, database     | What the user sees and clicks       |
| Talks via          | HTTP + JSON                         | HTTP + JSON                         |
| Entry point        | `Program.cs`                        | `src/main.ts`                       |
| Unit of code       | Controller                          | Component                           |
| Shared-code style  | Dependency injection                | Dependency injection (`inject()`)   |

### Request flow in development

```
Browser --> https://localhost:4200 (Angular dev server)
              |-- /            -> Angular files (hot reload)
              |-- /weatherforecast -> PROXY -> https://localhost:7171 (ASP.NET Core)
                                                  -> WeatherForecastController.Get()
                                                  -> JSON back to the browser
```

Why a proxy? The browser sees only one origin (port 4200), so there are no CORS errors
and Angular code can use plain relative URLs like `/weatherforecast`.

### In production

You run `ng build`, copy the output into the server's `wwwroot`, and ASP.NET Core serves
**both** the Angular files and the API from one origin. No proxy needed. That is what
`UseStaticFiles()` and `MapFallbackToFile("/index.html")` in `Program.cs` are for.

## 2. Backend, file by file

### `Program.cs`
Two phases:
1. **Services** (`builder.Services.AddControllers()`): register things into the dependency
   injection container.
2. **Middleware pipeline** (`app.Use...`): each request passes through these in order.
   `MapControllers()` connects URLs to controller methods.

### `Controllers/WeatherForecastController.cs`
- `[ApiController]` turns on API behaviours (automatic 400 on bad input, etc.).
- `[Route("[controller]")]` -> the class name minus "Controller" -> `/weatherforecast`.
- `[HttpGet]` -> this method answers `GET /weatherforecast`.
- Return a C# object/list and ASP.NET Core serializes it to JSON (property names become
  camelCase: `TemperatureC` -> `temperatureC`).
- The constructor takes `ILogger<...>`: you never call `new` on it, the framework
  **injects** it. This is dependency injection, the core idea of ASP.NET Core.

### `WeatherForecast.cs`
A plain model (DTO). `TemperatureF` is a computed property, so it appears in the JSON too.

### `AngularApp1.Server.csproj`
- `SpaProxy` package + `SpaProxyLaunchCommand` = when you run the server in Development,
  it runs `npm start` for you and sends the browser to the Angular dev server.
- `ProjectReference` to the `.esproj` makes Visual Studio build/start the client together
  with the server.

### `Properties/launchSettings.json`
Profiles for the Run button. The **https** profile sets `ASPNETCORE_HOSTINGSTARTUPASSEMBLIES`
to enable SpaProxy and defines the server URL `https://localhost:7171`.

## 3. Frontend, file by file

### `src/main.ts` + `src/app/app.config.ts`
`main.ts` bootstraps the root component with `appConfig`. `provideHttpClient()` in
`app.config.ts` registers Angular's `HttpClient` so it can be injected.

### `src/app/app.ts` (the component class)
- `@Component` ties together a selector, a template (`app.html`) and styles (`app.css`).
- `inject(HttpClient)` gets the HTTP service.
- `signal(...)` holds state (`forecasts`, `loading`, `error`). Read with `forecasts()`,
  write with `.set(...)`. Angular re-renders only what depends on a changed signal.
- `ngOnInit()` runs once when the component starts: it calls `GET /weatherforecast`.
- `interface WeatherForecast` mirrors the C# class so TypeScript can check your usage.

### `src/app/app.html` (the template)
- `{{ value }}` prints a value.
- `@if / @else if / @else` and `@for (... track ...)` are Angular's built-in control flow.
- `(click)="getForecasts()"` is event binding.

### `proxy.conf.js`
Tells `ng serve` which paths to forward to the backend. **If you add a new controller
route (say `/api/products`), add it to `context` here**, or the dev server will not forward it.

### `aspnetcore-https.js` and the `start` scripts in `package.json`
Exports the .NET dev HTTPS certificate so `ng serve --ssl` can use it. Runs through the
`prestart` script. `npm run start:http` is a no-certificate fallback.

### `src/app/app.spec.ts`
Unit tests using `HttpTestingController` to fake the server. Run with `npm test`.

## 4. How to run it

### Visual Studio 2022 (17.8+) on Windows, like the tutorial
1. Install the **ASP.NET and web development** workload, Node.js, and the .NET SDK.
2. Open `AngularApp1.sln`.
3. Right-click the solution -> **Configure Startup Projects** -> set `AngularApp1.Server`
   as the startup project and choose the **https** profile.
4. Press **F5**. A browser opens at `https://localhost:4200`. If prompted, trust the
   ASP.NET Core development certificate.

### Command line (any OS)
```
# terminal 1 - install client packages once
cd angularapp1.client
npm install

# trust the dev certificate once
dotnet dev-certs https --trust

# terminal 2 - run the server; SpaProxy starts "npm start" for you
cd AngularApp1.Server
dotnet run --launch-profile https
```
Or run them separately: `npm start` in the client folder and `dotnet run` in the server folder.

### Production-style build
```
cd angularapp1.client && npm run build
# copy dist/angularapp1.client/browser/* into AngularApp1.Server/wwwroot/
cd ../AngularApp1.Server && dotnet run
```
Open the server URL: one app, one origin.

## 5. Common problems

| Symptom | Cause / fix |
|---|---|
| Page says "Could not reach the API" | The server is not running, or the proxy target port differs from `launchSettings.json` |
| Certificate / SSL warning | Run `dotnet dev-certs https --trust` |
| `404` for a new API route in dev | Add the route to `context` in `proxy.conf.js` and restart `npm start` |
| Blank page after `ng build` served by .NET | Files must be copied into `wwwroot` and `UseStaticFiles()` must be present |
| `npm start` fails to find the certificate | Run `node aspnetcore-https` from the client folder through `npm start` |

## 6. Exercises (do these to actually learn it)

1. **Add a field**: add `Humidity` (int) to `WeatherForecast.cs`, then add it to the TypeScript
   interface and a new table column.
2. **Add a new endpoint**: create `ProductsController` with `GET /api/products` returning a
   hard-coded list. Add `/api/products` to `proxy.conf.js` and show it in a second Angular component.
3. **Add a POST**: accept a new product with `[HttpPost]` and `[FromBody]`, store it in a static
   `List<Product>`, and send it from an Angular form using `http.post(...)`.
4. **Add a service**: move the HTTP call out of `App` into `weather.service.ts`
   (`@Injectable({ providedIn: 'root' })`) and inject it into the component.
5. **Add a database**: add Entity Framework Core with SQLite, a `DbContext`, and replace the
   static list with real data.
6. **Add routing**: `ng generate component pages/home`, configure `provideRouter(...)`, and
   check that refreshing on `/home` still works through `MapFallbackToFile`.

## 7. What to learn next
- C#: records, LINQ, async/await, `Task<ActionResult<T>>`
- ASP.NET Core: model validation, EF Core, authentication (JWT / ASP.NET Identity), middleware
- Angular: routing, services, reactive forms, `HttpClient` interceptors, signals/`resource`
- Deployment: `dotnet publish` with the client build, Docker, Azure App Service

## 8. Lesson 2: the Products list (full-stack feature)

A feature that touches both sides follows the same five steps every time.

| Step | File | What it does |
|---|---|---|
| 1. Model | `AngularApp1.Server/Product.cs` | Describes the data (a C# `record`) |
| 2. Endpoint | `AngularApp1.Server/Controllers/ProductsController.cs` | `GET /api/products`, `GET /api/products?inStock=true`, `GET /api/products/{id}` |
| 3. Proxy | `angularapp1.client/proxy.conf.js` | `'/api'` added so the dev server forwards it |
| 4. Service | `src/app/products/product.service.ts` | All HTTP calls for products live here |
| 5. Component | `src/app/products/products.*` | Displays the data; `app.ts` imports it and `app.html` uses `<app-products />` |

New ideas:
- **`[FromQuery] bool? inStock`**: `?inStock=true` in the URL becomes a C# argument.
- **`ActionResult<T>` with `NotFound()`**: return a 404 for a missing id instead of crashing.
- **`[HttpGet("{id:int}")]`**: a route parameter, constrained to integers.
- **Services**: `@Injectable({ providedIn: 'root' })` creates one shared object. Components `inject()` it instead of calling `HttpClient` themselves.
- **Standalone `imports`**: a component can only use other components and pipes that it lists in its own `imports: [...]` (`Products` in `app.ts`, `CurrencyPipe` in `products.ts`).
- **The server filters, the client asks**: ticking the checkbox sends a new request with `?inStock=true`.

Try it: open `https://localhost:7171/api/products`, `.../api/products?inStock=true` and `.../api/products/3` directly in the browser.

Exercises for this lesson:
1. Add a `Description` field to `Product`, then show it as a column.
2. Add a category dropdown that calls `GET /api/products?category=Video` (add a second `[FromQuery]` parameter).
3. Make a `ProductDetail` component that calls `getById` and shows one product.
