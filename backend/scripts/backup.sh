#!/bin/bash
# Backup script for DevOps Bundle
# This script dumps the MongoDB database, zips it with the uploads folder, and creates an archive.
# You can run this via cron: '0 * * * * /path/to/backup.sh' for hourly backups

BACKUP_DIR="/root/backups"
APP_DIR="/root/devops-bundle"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
ARCHIVE_NAME="devops_backup_$TIMESTAMP.tar.gz"

mkdir -p $BACKUP_DIR
cd $APP_DIR

echo "[Backup] Starting backup at $TIMESTAMP..."

# 1. Dump MongoDB from inside the container
echo "[Backup] Dumping MongoDB..."
docker compose exec -T mongo mongodump --uri="mongodb://localhost:27017/devops-bundle" --out=/data/backup_temp

# 2. Copy dump out of container
echo "[Backup] Extracting dump..."
docker cp devops_mongo:/data/backup_temp ./backup_temp

# 3. Create tarball with DB dump and uploads folder
echo "[Backup] Archiving data..."
tar -czf $BACKUP_DIR/$ARCHIVE_NAME ./backup_temp ./backend/uploads

# 4. Cleanup temp files
echo "[Backup] Cleaning up..."
rm -rf ./backup_temp
docker compose exec -T mongo rm -rf /data/backup_temp

echo "[Backup] ✅ Successfully created $BACKUP_DIR/$ARCHIVE_NAME"

# (Optional) Upload to S3 or Google Drive using rclone or aws-cli here
# rclone copy $BACKUP_DIR/$ARCHIVE_NAME remote:devops-backups/
