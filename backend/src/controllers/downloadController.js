const path = require("path");
const fs = require("fs");
const User = require("../models/User");
const Download = require("../models/Download");
const { getClientIp } = require("../utils/helpers");

const MAX_DOWNLOADS = parseInt(process.env.MAX_DOWNLOADS || "3");

exports.downloadBundle = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user.isPaid) {
      return res.status(403).json({ success: false, message: "Purchase required to download" });
    }

    if (user.downloadCount >= MAX_DOWNLOADS) {
      return res.status(403).json({
        success: false,
        message: `Download limit (${MAX_DOWNLOADS}) exceeded. Contact support at trenddecoded769@gmail.com`,
      });
    }

    const bundlePath = process.env.BUNDLE_FILE_PATH || path.join(__dirname, "../../uploads/bundle/bundle.zip");

    if (!fs.existsSync(bundlePath)) {
      console.error("[Download] Bundle file not found at:", bundlePath);
      return res.status(503).json({
        success: false,
        message: "Bundle temporarily unavailable. Please contact support.",
      });
    }

    const stat = fs.statSync(bundlePath);

    user.downloadCount += 1;
    await user.save();

    await Download.create({
      userId: user._id,
      ipAddress: getClientIp(req),
      userAgent: req.headers["user-agent"] || "unknown",
      downloadNumber: user.downloadCount,
    });

    res.setHeader("Content-Type", "application/zip");
    res.setHeader("Content-Disposition", 'attachment; filename="Ultimate-DevOps-Interview-Mastery-Bundle.zip"');
    res.setHeader("Content-Length", stat.size);
    res.setHeader("X-Download-Count", user.downloadCount);
    res.setHeader("X-Downloads-Remaining", MAX_DOWNLOADS - user.downloadCount);
    res.setHeader("Cache-Control", "no-store, no-cache");

    const fileStream = fs.createReadStream(bundlePath);
    fileStream.on("error", (err) => {
      console.error("[Download] Stream error:", err);
      if (!res.headersSent) {
        res.status(500).json({ success: false, message: "Download failed. Try again." });
      }
    });

    fileStream.pipe(res);
  } catch (err) {
    next(err);
  }
};

exports.getDownloadInfo = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const downloads = await Download.find({ userId: user._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: {
        downloadCount: user.downloadCount,
        maxDownloads: MAX_DOWNLOADS,
        remaining: Math.max(0, MAX_DOWNLOADS - user.downloadCount),
        canDownload: user.isPaid && user.downloadCount < MAX_DOWNLOADS,
        downloads: downloads.map((d) => ({
          downloadNumber: d.downloadNumber,
          downloadedAt: d.createdAt,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
};
