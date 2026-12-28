# syntax=docker/dockerfile:1.4
FROM mcr.microsoft.com/dotnet/sdk:10.0@sha256:aff8e56307cc2389d1b07d60a2d9512402361d445be6e24630e1edf89ae50bcd AS build
WORKDIR /src

# Central Package Management: every PackageReference is versionless, so restore
# fails with NU1015 without the central version list in the context.
COPY Directory.Build.props Directory.Packages.props ./
COPY backend/worker/Orkyo.Community.Worker.csproj backend/worker/
# nuget.config declares the `github` source. The token reaches NuGet through the
# per-source credential variable below, so no file in this layer ever holds it:
# CI exports every build-stage layer to the Actions cache (cache-to mode=max).
COPY nuget.config ./

RUN --mount=type=secret,id=nuget_token,required=true \
    NuGetPackageSourceCredentials_github="Username=Kymr10n;Password=$(cat /run/secrets/nuget_token)" \
    dotnet restore backend/worker/Orkyo.Community.Worker.csproj -r linux-musl-x64 /p:PublishReadyToRun=true

COPY backend/ backend/

RUN dotnet publish backend/worker/Orkyo.Community.Worker.csproj \
    -c Release -o /app/publish --no-restore \
    -r linux-musl-x64 --no-self-contained /p:PublishReadyToRun=true

FROM mcr.microsoft.com/dotnet/runtime:10.0-alpine@sha256:38a23567ebfee147f276c2bca135aaef63899ac076bfd304222803bbcba5f896 AS runtime
LABEL org.opencontainers.image.source=https://github.com/Kymr10n/orkyo-community
WORKDIR /app
# The IANA time zone database. Alpine ships without it, and SchedulingEngine resolves
# every site's time zone through TimeZoneInfo — without this package each scheduled
# request write threw TimeZoneNotFoundException and surfaced as a 500. Installing a
# package is compatible with the digest-pinned base (only ad-hoc `apk upgrade` is not);
# CI builds this stage without the layer cache (`no-cache-filters: runtime` in foundation's
# reusable-product-ci.yml), so every build resolves the current Alpine package versions.
# krb5-libs: Npgsql probes GSSAPI on every first connection, and without the library the
# musl loader printed "Error loading shared library libgssapi_krb5.so.2" to stderr at
# startup. Harmless (it fell back to SCRAM), but it read as an error in every log.
RUN apk add --no-cache tzdata krb5-libs
COPY --from=build /app/publish .

RUN adduser -D -u 1001 -s /sbin/nologin appuser \
    && chown -R appuser:appuser /app
USER appuser

# The loop touches the heartbeat file after every pass (WorkerHeartbeat in foundation core).
# A process check only proved the process existed; a loop stuck on a hung connection stayed
# "healthy" indefinitely.
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD find /tmp/orkyo-worker.heartbeat -mmin -3 | grep -q . || exit 1

ENTRYPOINT ["dotnet", "Orkyo.Community.Worker.dll"]
