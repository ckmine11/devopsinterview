# 🛡️ DevOps Mastery: Database Backup & Restore Guide

This guide explains how your automated backups work and how to restore them if something goes wrong.

## 📥 How Backups Work
- The system automatically takes a complete MongoDB database dump **every day at 2:00 AM**.
- The backup is compressed into a `.tar.gz` file and sent directly to the admin's email (`trenddecoded769@gmail.com`).
- The email attachment contains everything needed to fully restore the website data (users, payments, downloads).

---

## 🚀 How to Restore the Database

If you ever need to restore the database from an email backup, follow the steps below depending on your operating system.

### Option 1: On Windows (Local Machine)

If you are running the project locally on your Windows PC using Docker Desktop:

1. **Download the Backup:** Download the `devops-db-backup-TIMESTAMP.tar.gz` file from your email to your computer.
2. **Open Terminal:** Open PowerShell or the VS Code Terminal in your project folder (`devops-bundle`).
3. **Run the Restore Script:** Type the following command, replacing the path with the actual location of your downloaded file:

```powershell
.\restore.ps1 -BackupFile "C:\Downloads\devops-db-backup-2026-05-28.tar.gz"
```
*(If PowerShell asks for execution policy permission, you can bypass it by running `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` first).*

### Option 2: On Linux / VPS (Production Server)

If you have deployed the project on a Linux VPS (like AWS EC2, DigitalOcean, Hostinger):

1. **Upload the Backup:** Upload the `devops-db-backup-TIMESTAMP.tar.gz` file to your server (using FileZilla, SCP, or downloading it directly).
2. **Make Script Executable:** Ensure the restore script has execution permissions:
   ```bash
   chmod +x restore.sh
   ```
3. **Run the Restore Script:**
   ```bash
   ./restore.sh /path/to/devops-db-backup-2026-05-28.tar.gz
   ```

---

## ⚠️ Important Notes
- **Overwrites Data:** Restoring a database **completely overwrites** all current data. Make sure you are restoring the correct file.
- **Docker Required:** The restore scripts automatically talk to the `devops_backend` and `devops_mongo` Docker containers. Ensure your Docker containers are running (`docker compose ps`) before attempting a restore.
- **No Manual Extraction Needed:** You do NOT need to extract the `.tar.gz` file yourself. Just pass the compressed file directly to the script, and it handles everything inside the secure Docker environment.
