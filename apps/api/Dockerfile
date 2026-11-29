# Multi-stage Dockerfile for SeatVision ASP.NET Core Web API
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy project files for caching layer
COPY ["apps/api/src/SeatVision.Api/SeatVision.Api.csproj", "apps/api/src/SeatVision.Api/"]
RUN dotnet restore "apps/api/src/SeatVision.Api/SeatVision.Api.csproj"

# Copy full solution and build
COPY . .
WORKDIR "/src/apps/api/src/SeatVision.Api"
RUN dotnet build "SeatVision.Api.csproj" -c Release -o /app/build
RUN dotnet publish "SeatVision.Api.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Runtime stage
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
ENV ASPNETCORE_ENVIRONMENT=Production

# Install curl for docker healthcheck
USER root
RUN apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*

COPY --from=build /app/publish .

HEALTHCHECK --interval=10s --timeout=5s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8080/health/live || exit 1

ENTRYPOINT ["dotnet", "SeatVision.Api.dll"]
