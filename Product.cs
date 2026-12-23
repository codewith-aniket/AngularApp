namespace AngularApp1.Server;

// A "model": a plain class describing the data we send to the client as JSON.
// A record gives you a constructor, equality and immutability for free.
public record Product(int Id, string Name, string Category, decimal Price, bool InStock);
