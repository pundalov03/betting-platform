using BettingPlatform.Application.Auth;
using BettingPlatform.Application.Bets;
using BettingPlatform.Application.Comments;
using BettingPlatform.Application.Events;
using BettingPlatform.Application.Stats;
using Microsoft.Extensions.DependencyInjection;

namespace BettingPlatform.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IEventService, EventService>();
        services.AddScoped<IBetService, BetService>();
        services.AddScoped<ICommentService, CommentService>();
        services.AddScoped<IStatsService, StatsService>();

        return services;
    }
}
