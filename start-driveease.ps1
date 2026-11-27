param([switch]$KeepAlive)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting DriveEase Microservices & Frontend..." -ForegroundColor Cyan

$services = @(
    @{ Name = "eureka-server"; Port = 8761; Jar = "$root\backend\eureka-server\target\eureka-server-1.0.0.jar" },
    @{ Name = "user-service"; Port = 8081; Jar = "$root\backend\user-service\target\user-service-1.0.0.jar" },
    @{ Name = "vehicle-service"; Port = 8082; Jar = "$root\backend\vehicle-service\target\vehicle-service-1.0.0.jar" },
    @{ Name = "booking-service"; Port = 8083; Jar = "$root\backend\booking-service\target\booking-service-1.0.0.jar" },
    @{ Name = "maintenance-service"; Port = 8084; Jar = "$root\backend\maintenance-service\target\maintenance-service-1.0.0.jar" },
    @{ Name = "api-gateway"; Port = 8080; Jar = "$root\backend\api-gateway\target\api-gateway-1.0.0.jar" }
)

New-Item -ItemType Directory -Force -Path "$root\logs" | Out-Null

# Load .env variables into process environment
if (Test-Path "$root\.env") {
    Get-Content "$root\.env" | ForEach-Object {
        if ($_ -match '^\s*([^#][^=]+)=(.*)$') {
            [Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim(), "Process")
        }
    }
}

foreach ($svc in $services) {
    Write-Host "Launching $($svc.Name) on port $($svc.Port)..."
    Start-Process -FilePath "java" `
        -ArgumentList "-jar", $svc.Jar `
        -WorkingDirectory $root `
        -RedirectStandardOutput "$root\logs\$($svc.Name).out.log" `
        -RedirectStandardError "$root\logs\$($svc.Name).err.log" `
        -WindowStyle Hidden
    if ($svc.Name -eq "eureka-server") {
        Start-Sleep -Seconds 8
    } else {
        Start-Sleep -Seconds 2
    }
}

Write-Host "Launching React Frontend on http://localhost:5173 ..."
Start-Process -FilePath "cmd.exe" `
    -ArgumentList "/c", "npm run dev" `
    -WorkingDirectory "$root\frontend" `
    -RedirectStandardOutput "$root\logs\frontend.out.log" `
    -RedirectStandardError "$root\logs\frontend.err.log" `
    -WindowStyle Hidden

Write-Host "DriveEase startup initiated. Eureka: http://localhost:8761 | API Gateway: http://localhost:8080 | App: http://localhost:5173" -ForegroundColor Green

if ($KeepAlive) {
    while ($true) { Start-Sleep -Seconds 30 }
}
