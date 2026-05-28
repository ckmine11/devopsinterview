const cron = require("node-cron");
const { exec } = require("child_process");
const fs = require("fs");
const { sendEmail } = require("./email");

const performBackup = async () => {
  console.log(`[Backup] Starting automated email backup at ${new Date().toISOString()}`);
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const dumpDir = `/tmp/dump-${timestamp}`;
  const archivePath = `/tmp/backup-${timestamp}.tar.gz`;
  const mongoUri = process.env.MONGO_URI || "mongodb://mongo:27017/devops-bundle";
  const adminEmail = process.env.SMTP_USER; // Send backup to the admin's email

  if (!adminEmail) {
    console.error("[Backup] SMTP_USER is not set. Cannot send backup email.");
    return;
  }

  try {
    // 1. Run mongodump
    console.log("[Backup] Running mongodump...");
    await new Promise((resolve, reject) => {
      exec(`mongodump --uri="${mongoUri}" --out="${dumpDir}"`, (error) => {
        if (error) {
          console.error(`[Backup] mongodump error: ${error.message}`);
          return reject(error);
        }
        resolve();
      });
    });

    // 2. Compress the dump
    console.log("[Backup] Compressing backup...");
    await new Promise((resolve, reject) => {
      exec(`tar -czf "${archivePath}" -C "${dumpDir}" .`, (error) => {
        if (error) {
          console.error(`[Backup] tar error: ${error.message}`);
          return reject(error);
        }
        resolve();
      });
    });

    // 3. Send via Email
    console.log("[Backup] Sending backup via Email...");
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2 style="color: #6366f1;">Automated Database Backup</h2>
        <p>Attached is your daily MongoDB database backup.</p>
        <p><strong>Date:</strong> ${new Date().toUTCString()}</p>
        <p>To restore this backup, extract the .tar.gz file and run <code>mongorestore</code>.</p>
      </div>
    `;

    const emailSent = await sendEmail({
      to: adminEmail,
      subject: `[DevOps Mastery] Database Backup - ${timestamp}`,
      html: htmlContent,
      attachments: [
        {
          filename: `devops-db-backup-${timestamp}.tar.gz`,
          path: archivePath,
        },
      ],
    });

    if (emailSent) {
      console.log(`[Backup] Successfully emailed backup to ${adminEmail}`);
    } else {
      console.error("[Backup] Failed to send backup email.");
    }

  } catch (err) {
    console.error("[Backup] Backup process failed:", err);
  } finally {
    // 4. Cleanup temporary files
    console.log("[Backup] Cleaning up local temporary files...");
    try {
      if (fs.existsSync(dumpDir)) {
        exec(`rm -rf "${dumpDir}"`, () => {});
      }
      if (fs.existsSync(archivePath)) {
        fs.unlinkSync(archivePath);
      }
    } catch (cleanupErr) {
      console.error("[Backup] Cleanup error:", cleanupErr.message);
    }
  }
};

const initBackupCron = () => {
  // Schedule backup to run every day at 2:00 AM server time
  cron.schedule("0 2 * * *", () => {
    performBackup();
  });
  console.log("[Backup] Automated daily email backup cron job initialized (2:00 AM).");
};

module.exports = {
  initBackupCron,
  performBackup,
};
