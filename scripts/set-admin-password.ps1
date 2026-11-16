param([Parameter(Mandatory=$true)][string]$Email)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
$taskPassword = Read-Host 'Nueva contraseña de administración (mínimo 12 caracteres)' -AsSecureString
$taskConfirm = Read-Host 'Repite la contraseña' -AsSecureString
try {
    $taskPlain = [System.Net.NetworkCredential]::new('', $taskPassword).Password
    $taskPlainConfirm = [System.Net.NetworkCredential]::new('', $taskConfirm).Password
    if ($taskPlain.Length -lt 12) { throw 'La contraseña debe tener al menos 12 caracteres.' }
    if ($taskPlain -cne $taskPlainConfirm) { throw 'Las contraseñas no coinciden.' }
    $taskRaw = & npx.cmd --no-install supabase projects api-keys --project-ref avrozhqahmaaaqgsdwva --output json
    if ($LASTEXITCODE -ne 0) { throw 'No se pudo acceder a Supabase CLI. Completa supabase login localmente.' }
    $taskKeys = $taskRaw | ConvertFrom-Json
    $taskPrivate = @($taskKeys | Where-Object { $_.name -eq 'service_role' })
    if ($taskPrivate.Count -ne 1) { throw 'No se pudo identificar la credencial privada.' }
    $env:SUPABASE_ADMIN_EMAIL = $Email
    $env:SUPABASE_ADMIN_KEY = $taskPrivate[0].api_key
    $env:SUPABASE_ADMIN_PASSWORD = $taskPlain
    & node scripts/provision-admin.mjs
    if ($LASTEXITCODE -ne 0) { throw 'No se completó la configuración; revisa el mensaje anterior.' }
} finally {
    Remove-Item Env:SUPABASE_ADMIN_EMAIL,Env:SUPABASE_ADMIN_KEY,Env:SUPABASE_ADMIN_PASSWORD -ErrorAction SilentlyContinue
    $taskPlain = $null; $taskPlainConfirm = $null; $taskKeys = $null; $taskRaw = $null; $taskPrivate = $null
    $taskPassword.Dispose(); $taskConfirm.Dispose()
}
