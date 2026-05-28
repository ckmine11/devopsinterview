#!/bin/bash

# ==============================================================================
# Database Restore Script for DevOps Bundle
# Usage: ./restore.sh <path_to_backup.tar.gz>
# ==============================================================================

if [ -z "$1" ]; then
  echo "Error: Please provide the path to the backup file."
  echo "Usage: ./restore.sh <path_to_backup.tar.gz>"
  exit 1
fi

BACKUP_FILE=$1

if [ ! -f "$BACKUP_FILE" ]; then
  echo "Error: File '$BACKUP_FILE' not found!"
  exit 1
fi

echo "🚀 Starting database restoration process..."
echo "📂 Selected backup file: $BACKUP_FILE"

# Copy the backup file into the backend container
echo "⏳ Copying backup to the backend container..."
docker cp "$BACKUP_FILE" devops_backend:/tmp/restore.tar.gz

# Execute the restore process inside the container
echo "⏳ Extracting and restoring the database (this will overwrite existing data)..."
docker exec devops_backend sh -c "
  mkdir -p /tmp/restore-dir && \
  tar -xzf /tmp/restore.tar.gz -C /tmp/restore-dir && \
  echo 'Starting mongorestore...' && \
  mongorestore --uri='mongodb://mongo:27017/devops-bundle' --drop /tmp/restore-dir/devops-bundle && \
  echo 'Cleaning up temporary files...' && \
  rm -rf /tmp/restore.tar.gz /tmp/restore-dir
"

if [ $? -eq 0 ]; then
  echo "✅ Database restore completed successfully!"
else
  echo "❌ Database restore failed. Please check the error logs above."
fi
