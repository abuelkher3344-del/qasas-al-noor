param(
  [ValidateSet('assembleDebug', 'bundleRelease')]
  [string]$Task = 'bundleRelease'
)

$projectRoot = Split-Path -Parent $PSScriptRoot
$useReleaseSigning = $Task -eq 'bundleRelease'
$signingVariableNames = @(
  'ANDROID_KEYSTORE_PATH',
  'ANDROID_STORE_PASSWORD',
  'ANDROID_KEY_ALIAS',
  'ANDROID_KEY_PASSWORD'
)
$previousSigningValues = @{}
$signingValues = @{}
$previousJavaHome = [Environment]::GetEnvironmentVariable('JAVA_HOME', 'Process')
$previousPath = $env:PATH
$driveCreated = $false
$locationPushed = $false
$buildExitCode = 1

$javaHomeCandidates = @()
if ($previousJavaHome) {
  $javaHomeCandidates += Join-Path (Split-Path -Parent $previousJavaHome) 'jdk21'
  $javaHomeCandidates += $previousJavaHome
}
if ($env:LOCALAPPDATA) {
  $javaHomeCandidates += Join-Path $env:LOCALAPPDATA 'Programs\dev-tools\jdk21'
}
$javaHomeForBuild = $null
foreach ($candidateJavaHome in ($javaHomeCandidates | Select-Object -Unique)) {
  $releaseFile = Join-Path $candidateJavaHome 'release'
  if ((Test-Path -LiteralPath (Join-Path $candidateJavaHome 'bin\javac.exe')) -and (Test-Path -LiteralPath $releaseFile)) {
    $javaRelease = [System.IO.File]::ReadAllText($releaseFile)
    if ($javaRelease -match '(?m)^JAVA_VERSION="21(?:[."-]|$)') {
      $javaHomeForBuild = $candidateJavaHome
      break
    }
  }
}
if (-not $javaHomeForBuild) {
  throw 'A JDK 21 installation is required to build this Android release.'
}

if ($useReleaseSigning) {
  $rootPath = [System.IO.Path]::GetPathRoot($projectRoot)
  $appDirectories = @(
    Get-ChildItem -LiteralPath $rootPath -Directory | ForEach-Object {
      $candidate = Join-Path $_.FullName 'Qasas_AlNoor_Pro'
      if (Test-Path -LiteralPath $candidate -PathType Container) {
        $candidate
      }
    }
  )
  if ($appDirectories.Count -ne 1) {
    throw 'Could not uniquely locate the external app signing data directory.'
  }

  $dataFiles = @(Get-ChildItem -LiteralPath $appDirectories[0] -File -Filter '*.txt')
  if ($dataFiles.Count -ne 1) {
    throw 'Expected exactly one signing data text file in the external app directory.'
  }

  $signingText = [System.IO.File]::ReadAllText($dataFiles[0].FullName, [System.Text.Encoding]::UTF8)
  $signingLines = $signingText -split '\r?\n'
  foreach ($field in @('Keystore Path', 'Store Password', 'Key Alias', 'Key Password')) {
    $pattern = '^\s*' + [regex]::Escape($field) + '\s*:\s*(.*)$'
    $match = $signingLines | Where-Object { $_ -match $pattern } | Select-Object -First 1
    if (-not $match) {
      throw "Signing data is missing the required field: $field"
    }
    $value = [regex]::Match($match, $pattern).Groups[1].Value.Trim()
    if ([string]::IsNullOrWhiteSpace($value)) {
      throw "Signing data has an empty required field: $field"
    }
    switch ($field) {
      'Keystore Path' { $signingValues['ANDROID_KEYSTORE_PATH'] = $value }
      'Store Password' { $signingValues['ANDROID_STORE_PASSWORD'] = $value }
      'Key Alias' { $signingValues['ANDROID_KEY_ALIAS'] = $value }
      'Key Password' { $signingValues['ANDROID_KEY_PASSWORD'] = $value }
    }
  }

  if (-not (Test-Path -LiteralPath $signingValues['ANDROID_KEYSTORE_PATH'] -PathType Leaf)) {
    throw 'The keystore referenced by the external signing data does not exist.'
  }
}

$driveLetter = $null
foreach ($candidate in @('Z', 'Y', 'X', 'W', 'V', 'U', 'T', 'S', 'R', 'Q')) {
  if (-not (Get-PSDrive -Name $candidate -PSProvider FileSystem -ErrorAction SilentlyContinue)) {
    $driveLetter = $candidate
    break
  }
}

if (-not $driveLetter) {
  throw 'No free drive letter is available for the Android build path.'
}

$drive = "${driveLetter}:"

try {
  [Environment]::SetEnvironmentVariable('JAVA_HOME', $javaHomeForBuild, 'Process')
  $env:PATH = (Join-Path $javaHomeForBuild 'bin') + ';' + $previousPath

  if ($useReleaseSigning) {
    foreach ($name in $signingVariableNames) {
      $previousSigningValues[$name] = [Environment]::GetEnvironmentVariable($name, 'Process')
      [Environment]::SetEnvironmentVariable($name, $signingValues[$name], 'Process')
    }
  }

  & subst.exe $drive $projectRoot
  if ($LASTEXITCODE -ne 0) {
    throw 'Could not create an ASCII drive alias for the Android project.'
  }
  $driveCreated = $true

  Push-Location "$drive\android"
  $locationPushed = $true
  try {
    $gradleArguments = @($Task, '--console=plain')
    if ($useReleaseSigning) {
      $gradleArguments += '--no-daemon'
    }
    & .\gradlew.bat @gradleArguments
    $buildExitCode = $LASTEXITCODE
  } finally {
    Pop-Location
    $locationPushed = $false
  }
} finally {
  if ($locationPushed) {
    Pop-Location
  }
  if ($driveCreated) {
    & subst.exe $drive /D
    if ($LASTEXITCODE -ne 0 -and $buildExitCode -eq 0) {
      $buildExitCode = 1
    }
  }
  if ($useReleaseSigning) {
    foreach ($name in $signingVariableNames) {
      [Environment]::SetEnvironmentVariable($name, $previousSigningValues[$name], 'Process')
    }
  }
  [Environment]::SetEnvironmentVariable('JAVA_HOME', $previousJavaHome, 'Process')
  $env:PATH = $previousPath
}

exit $buildExitCode
