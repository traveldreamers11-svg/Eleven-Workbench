param([string]$Id='one',[string]$Case='qa')
$ErrorActionPreference='Stop'
$env:ELEVEN_TEST_ID=$Id
$root=Join-Path $env:TEMP ('ElevenVerify'+$Id)
$app=Join-Path (Split-Path -Parent $PSScriptRoot) 'Eleven·工作台'
Copy-Item -LiteralPath "$PSScriptRoot\$Case.js" -Destination "$app\qa.js" -Force
if($Case -eq 'check-cards'){
    $module=Get-Content -Raw -LiteralPath "$PSScriptRoot\collector.mjs" -Encoding UTF8
    $module=$module.Substring(0,$module.IndexOf('async function collect()')).Replace('new URL(location.href)','new URL(fixtureURL)')
    $source=Get-Content -Raw -LiteralPath "$PSScriptRoot\check-cards.js" -Encoding UTF8
    Set-Content -Encoding UTF8 -LiteralPath "$app\qa.js" -Value ($module+$source)
}
$p=Start-Process -FilePath "$app\ElevenTest.exe" -PassThru -WindowStyle Hidden
if(-not $p.WaitForExit(23000)){Write-Output "test timeout $($p.Id)";return}
if(Test-Path "$root\error.txt"){Get-Content "$root\error.txt"}
if(Test-Path "$root\qa.log"){Get-Content "$root\qa.log"}
Get-ChildItem $root -File | Select-Object Name,Length
Write-Output $root
