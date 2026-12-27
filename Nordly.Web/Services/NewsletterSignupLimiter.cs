using System.Threading.RateLimiting;

namespace Nordly.Web.Services;

/// <summary>
/// Begrenser nyhetsbrevpåmeldinger per IP-adresse. Hver påmelding sender en e-post, så uten en grense
/// kan skjemaet brukes til å sende e-post til fremmede og tømme e-postkvoten.
/// </summary>
public sealed class NewsletterSignupLimiter : IDisposable
{
    public const int PermitLimit = 5;

    private readonly PartitionedRateLimiter<string> _limiter =
        PartitionedRateLimiter.Create<string, string>(ipAddress =>
            RateLimitPartition.GetFixedWindowLimiter(ipAddress, _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = PermitLimit,
                Window = TimeSpan.FromMinutes(15),
                QueueLimit = 0,
                AutoReplenishment = true
            }));

    public bool TryAcquire(HttpContext context)
    {
        using var lease = _limiter.AttemptAcquire(context.Connection.RemoteIpAddress?.ToString() ?? "unknown");
        return lease.IsAcquired;
    }

    public void Dispose() => _limiter.Dispose();
}
