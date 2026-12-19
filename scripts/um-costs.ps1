#requires -Version 7.2
[CmdletBinding()]
param(
    [Parameter(Mandatory)][ValidateNotNullOrEmpty()][string] $Excerpt,
    [ValidateSet('deepseek','mimo')][string] $FreeModel = 'deepseek',
    [switch] $DryRun
)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
$config = Get-Content -LiteralPath (Join-Path $root 'opencode.json') -Raw | ConvertFrom-Json
$model = @{ deepseek = 'opencode/deepseek-v4.1-flash-free'; mimo = 'opencode/mimo-v2.6-flash-free' }[$FreeModel]
$agent = $config.agent.'um-costs'
if ($agent.model -ne 'opencode/deepseek-v4.1-flash-free' -or $Excerpt.Length -gt 6000) { throw 'Check free model and excerpt size (6000 characters max).' }
# Run in a separate process so the parent shell never inherits the configuration.
$isolated = @{
    model = $model
    small_model = $model
    enabled_providers = @('opencode')
    share = 'disabled'
    permission = @{ '*' = 'deny' }
    default_agent = 'um-costs'
    agent = @{ 'um-costs' = @{ mode = 'primary'; model = $model; description = $agent.description; prompt = $agent.prompt; permission = @{ '*' = 'deny' } } }
}
$settings = $isolated | ConvertTo-Json -Depth 8 -Compress
$work = Join-Path ([IO.Path]::GetTempPath()) 'UniMatch-public-costs'
$command = (Get-Command opencode.ps1 -CommandType ExternalScript | Select-Object -First 1).Source
if ($DryRun) {
    Write-Output "Offline preflight: $model, --pure, tools denied, $($Excerpt.Length) characters"
    return
}
New-Item -ItemType Directory -Force -Path $work | Out-Null
$start = [Diagnostics.ProcessStartInfo]::new()
$start.FileName = (Get-Process -Id $PID).Path
$start.UseShellExecute = $false
$start.WorkingDirectory = $work
$start.Environment['XDG_CONFIG_HOME'] = Join-Path $work 'config'
$start.Environment['OPENCODE_DISABLE_PROJECT_CONFIG'] = '1'
$start.Environment['OPENCODE_DISABLE_CLAUDE_CODE'] = '1'
$start.Environment['OPENCODE_CONFIG_CONTENT'] = $settings
$start.RedirectStandardOutput = $true
$start.StandardOutputEncoding = [Text.Encoding]::UTF8
foreach ($arg in @('-NoProfile','-File',$command,'run','--pure','--agent','um-costs','--model',$model,'--format','json',("Public evidence only. " + $Excerpt))) {
    $start.ArgumentList.Add($arg)
}
$proc = [Diagnostics.Process]::Start($start)
try {
    $output = $proc.StandardOutput.ReadToEndAsync()
    if (!$proc.WaitForExit(60000)) {
        $proc.Kill($true)
        throw 'One minute elapsed. Stopped worker. Check quota before retrying.'
    }
    $events = $output.GetAwaiter().GetResult() -split '\r?\n' | Where-Object { $_ -match '^\{' } | ForEach-Object { $_ | ConvertFrom-Json }
    if ($proc.ExitCode -or ($events | Where-Object type -eq 'error')) { throw 'OpenCode failed. Check quota. No fallback.' }
    $json = (($events | Where-Object type -eq 'text' | ForEach-Object { $_.part.text }) -join '').Trim()
    if (!$json.StartsWith('[') -or !($json | Test-Json)) { throw 'Missing JSON array. Review the response before reuse.' }
    Write-Output $json
} finally {
    $proc.Dispose()
}
