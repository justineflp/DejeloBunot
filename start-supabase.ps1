$ErrorActionPreference = "Stop"

$RootDir = $PSScriptRoot
$EnvFile = Join-Path $RootDir ".env"

if (-not (Test-Path $EnvFile)) {
    Write-Error "Missing .env file at $EnvFile. Copy .env.example to .env and set SUPABASE_DB_PASSWORD first."
}

# Load .env into current process environment
Get-Content $EnvFile | ForEach-Object {
    if ($_ -match '^\s*([^#][^=]+)=(.*)$') {
        [Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim(), "Process")
    }
}
$env:SPRING_PROFILES_ACTIVE = "prod"

$JarPath = Join-Path $RootDir "backend\target\bunot.jar"
if (-not (Test-Path $JarPath)) {
    Write-Host "Building backend JAR..." -ForegroundColor Yellow
    Push-Location (Join-Path $RootDir "backend")
    try {
        mvn package -DskipTests
    } finally {
        Pop-Location
    }
}

Write-Host "Starting backend (prod profile -> Supabase)..." -ForegroundColor Cyan
$BackendProc = Start-Process -FilePath "java" `
    -ArgumentList "-jar", "target\bunot.jar" `
    -WorkingDirectory (Join-Path $RootDir "backend") `
    -PassThru `
    -NoNewWindow

try {
    $Ready = $false
    for ($i = 0; $i -lt 30; $i++) {
        Start-Sleep -Seconds 1
        if ($BackendProc.HasExited) {
            throw "Backend exited unexpectedly with code $($BackendProc.ExitCode)."
        }
        try {
            $Health = Invoke-RestMethod -Uri "http://localhost:8080/actuator/health" -TimeoutSec 2
            if ($Health.status -eq "UP") {
                $Ready = $true
                break
            }
        } catch {}
    }

    if (-not $Ready) {
        throw "Backend did not become healthy on http://localhost:8080 within 30 seconds."
    }

    Write-Host ""
    Write-Host "Backend is UP and connected to Supabase!" -ForegroundColor Green
    Write-Host "Starting frontend on http://localhost:5173 (Ctrl+C to stop both)..." -ForegroundColor Cyan
    Write-Host ""

    Push-Location (Join-Path $RootDir "frontend")
    try {
        npm run dev
    } finally {
        Pop-Location
    }
} finally {
    if ($BackendProc -and -not $BackendProc.HasExited) {
        Write-Host "Stopping backend..." -ForegroundColor Yellow
        Stop-Process -Id $BackendProc.Id -Force
    }
}
