param (
    [Parameter(Mandatory=$true, HelpMessage="Path to the backup .tar.gz file")]
    [string]$BackupFile
)

# ==============================================================================
# Database Restore Script for DevOps Bundle (Windows PowerShell)
# Usage: .\restore.ps1 -BackupFile <path_to_backup.tar.gz>
# ==============================================================================

if (!(Test-Path $BackupFile)) {
    Write-Host "Error: File '$BackupFile' not found!" -ForegroundColor Red
    exit 1
}

Write-Host "🚀 Starting database restoration process..." -ForegroundColor Cyan
Write-Host "📂 Selected backup file: $BackupFile" -ForegroundColor Cyan

# Copy the backup file into the backend container
Write-Host "⏳ Copying backup to the backend container..." -ForegroundColor Yellow
docker cp $BackupFile devops_backend:/tmp/restore.tar.gz

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to copy file to Docker container." -ForegroundColor Red
    exit 1
}

# Execute the restore process inside the container
Write-Host "⏳ Extracting and restoring the database (this will overwrite existing data)..." -ForegroundColor Yellow
$command = "mkdir -p /tmp/restore-dir && tar -xzf /tmp/restore.tar.gz -C /tmp/restore-dir && echo 'Starting mongorestore...' && mongorestore --uri='mongodb://mongo:27017/devops-bundle' --drop /tmp/restore-dir/devops-bundle && echo 'Cleaning up temporary files...' && rm -rf /tmp/restore.tar.gz /tmp/restore-dir"

docker exec devops_backend sh -c $command

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Database restore completed successfully!" -ForegroundColor Green
} else {
    Write-Host "❌ Database restore failed. Please check the error logs above." -ForegroundColor Red
}
