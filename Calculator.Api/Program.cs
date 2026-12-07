using System.Globalization;

var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

app.MapPost("/api/calculate", (CalculationRequest request) =>
{
    if (request.Left is not decimal left || request.Right is not decimal right)
    {
        return Results.BadRequest(new { error = "Enter two numbers." });
    }

    try
    {
        decimal result;

        switch (request.Operator)
        {
            case "+":
                result = left + right;
                break;
            case "-":
                result = left - right;
                break;
            case "*":
                result = left * right;
                break;
            case "/" when right == 0:
                return Results.BadRequest(new { error = "Cannot divide by zero." });
            case "/":
                result = left / right;
                break;
            default:
                return Results.BadRequest(new { error = "Unknown operator." });
        }

        // Return decimal text so the browser can display the value without rounding it.
        return Results.Ok(new
        {
            result = result.ToString(CultureInfo.InvariantCulture)
        });
    }
    catch (OverflowException)
    {
        return Results.BadRequest(new { error = "The result is too large." });
    }
});

app.Run();

record CalculationRequest(decimal? Left, decimal? Right, string? Operator);
