# syntax=docker/dockerfile:1

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Restore first so the dependency layer is cached between code changes.
COPY Directory.Build.props BettingPlatform.sln ./
COPY src/BettingPlatform.Domain/BettingPlatform.Domain.csproj src/BettingPlatform.Domain/
COPY src/BettingPlatform.Application/BettingPlatform.Application.csproj src/BettingPlatform.Application/
COPY src/BettingPlatform.Infrastructure/BettingPlatform.Infrastructure.csproj src/BettingPlatform.Infrastructure/
COPY src/BettingPlatform.Api/BettingPlatform.Api.csproj src/BettingPlatform.Api/
RUN dotnet restore src/BettingPlatform.Api/BettingPlatform.Api.csproj

COPY src/ src/
RUN dotnet publish src/BettingPlatform.Api/BettingPlatform.Api.csproj \
    --configuration Release \
    --no-restore \
    --output /app/publish \
    /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app

ENV ASPNETCORE_HTTP_PORTS=8080 \
    DOTNET_RUNNING_IN_CONTAINER=true

COPY --from=build /app/publish .

USER $APP_UID
EXPOSE 8080

ENTRYPOINT ["dotnet", "BettingPlatform.Api.dll"]
