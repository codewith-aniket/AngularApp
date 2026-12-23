using Microsoft.AspNetCore.Mvc;

namespace AngularApp1.Server.Controllers;

[ApiController]
[Route("api/[controller]")] // -> /api/products
public class ProductsController : ControllerBase
{
    // In-memory data for now. In a real app this comes from a database (e.g. EF Core).
    private static readonly List<Product> Products =
    [
        new(1, "Mechanical Keyboard", "Accessories", 89.99m, true),
        new(2, "27-inch Monitor", "Displays", 249.00m, true),
        new(3, "USB-C Dock", "Accessories", 129.50m, false),
        new(4, "Laptop Stand", "Accessories", 34.90m, true),
        new(5, "Webcam 1080p", "Video", 59.00m, false),
    ];

    // GET /api/products           -> all products
    // GET /api/products?inStock=true -> only products that are in stock
    [HttpGet]
    public ActionResult<IEnumerable<Product>> GetAll([FromQuery] bool? inStock = null)
    {
        var result = inStock is null
            ? Products
            : Products.Where(p => p.InStock == inStock.Value).ToList();

        return Ok(result);
    }

    // GET /api/products/3 -> one product, or 404 if it does not exist
    [HttpGet("{id:int}")]
    public ActionResult<Product> GetById(int id)
    {
        var product = Products.FirstOrDefault(p => p.Id == id);
        return product is null ? NotFound() : Ok(product);
    }
}
