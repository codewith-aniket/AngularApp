var builder = WebApplication.CreateBuilder(args);

// 1. Register services (dependency injection container).
builder.Services.AddControllers();

var app = builder.Build();

// 2. Build the middleware pipeline. Order matters: each request flows top to bottom.
app.UseDefaultFiles();   // "/" -> "/index.html"
app.UseStaticFiles();    // serve the built Angular files from wwwroot

app.UseHttpsRedirection();
app.UseAuthorization();

app.MapControllers();    // routes like GET /weatherforecast -> WeatherForecastController

// Anything that is not an API route or a real file (e.g. /some/angular/route)
// returns index.html so the Angular router can handle it.
app.MapFallbackToFile("/index.html");

app.Run();
