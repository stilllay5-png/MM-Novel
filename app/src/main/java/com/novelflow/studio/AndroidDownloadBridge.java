package com.novelflow.studio;

import android.app.Activity;
import android.app.DownloadManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.Toast;

import androidx.core.app.NotificationCompat;
import androidx.core.content.FileProvider;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

public class AndroidDownloadBridge {
    private static final String CHANNEL_ID = "novelflow_downloads";
    private final Activity activity;
    private final WebView webView;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());

    private Uri lastSavedUri = null;
    private String lastSavedMimeType = "application/msword";
    private String lastSavedFileName = "";

    public AndroidDownloadBridge(Activity activity, WebView webView) {
        this.activity = activity;
        this.webView = webView;
        createNotificationChannel();
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID,
                    "NovelFlow Downloads",
                    NotificationManager.IMPORTANCE_DEFAULT
            );
            channel.setDescription("Downloaded .doc, .txt, and .sql files");
            NotificationManager manager = activity.getSystemService(NotificationManager.class);
            if (manager != null) {
                manager.createNotificationChannel(channel);
            }
        }
    }

    private String sanitizeFileName(String rawName) {
        String name = (rawName == null || rawName.trim().isEmpty()) ? "NovelFlow_Chapter.doc" : rawName.trim();
        name = name.replaceAll("[\\\\/:*?\"<>|]", "_");
        if (name.length() > 140) {
            name = name.substring(0, 140);
        }
        return name;
    }

    @JavascriptInterface
    public void saveBase64File(final String base64Data, final String rawFileName, final String rawMimeType) {
        new Thread(() -> {
            String safeName = sanitizeFileName(rawFileName);
            String mimeType = (rawMimeType == null || rawMimeType.trim().isEmpty())
                    ? (safeName.toLowerCase().endsWith(".doc") ? "application/msword" : "text/plain")
                    : rawMimeType.trim();

            try {
                byte[] fileBytes = Base64.decode(base64Data, Base64.DEFAULT);
                Uri savedUri;
                String displayPath;

                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    // Android 10+ (Scoped Storage -> Phone Downloads/NovelFlow/ with zero permission prompts)
                    ContentResolver resolver = activity.getContentResolver();
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Downloads.DISPLAY_NAME, safeName);
                    values.put(MediaStore.Downloads.MIME_TYPE, mimeType);
                    values.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/NovelFlow");
                    values.put(MediaStore.Downloads.IS_PENDING, 1);

                    Uri collection = MediaStore.Downloads.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY);
                    savedUri = resolver.insert(collection, values);
                    if (savedUri == null) {
                        throw new Exception("MediaStore insert failed");
                    }

                    try (OutputStream out = resolver.openOutputStream(savedUri)) {
                        if (out == null) throw new Exception("Unable to open output stream");
                        out.write(fileBytes);
                        out.flush();
                    }

                    values.clear();
                    values.put(MediaStore.Downloads.IS_PENDING, 0);
                    resolver.update(savedUri, values, null, null);
                    displayPath = "Downloads/NovelFlow/" + safeName;
                } else {
                    // Android 7.0 - 9.0 Legacy Public Downloads Directory
                    File downloadsRoot = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS);
                    File targetDir = new File(downloadsRoot, "NovelFlow");
                    if (!targetDir.exists()) {
                        //noinspection ResultOfMethodCallIgnored
                        targetDir.mkdirs();
                    }
                    File outFile = new File(targetDir, safeName);
                    try (FileOutputStream fos = new FileOutputStream(outFile)) {
                        fos.write(fileBytes);
                        fos.flush();
                    }

                    MediaScannerConnection.scanFile(
                            activity,
                            new String[]{outFile.getAbsolutePath()},
                            new String[]{mimeType},
                            null
                    );

                    try {
                        DownloadManager dm = (DownloadManager) activity.getSystemService(Context.DOWNLOAD_SERVICE);
                        if (dm != null) {
                            dm.addCompletedDownload(
                                    safeName,
                                    "NovelFlow Studio",
                                    true,
                                    mimeType,
                                    outFile.getAbsolutePath(),
                                    outFile.length(),
                                    true
                            );
                        }
                    } catch (Exception ignored) {}

                    savedUri = FileProvider.getUriForFile(
                            activity,
                            activity.getPackageName() + ".fileprovider",
                            outFile
                    );
                    displayPath = outFile.getAbsolutePath();
                }

                lastSavedUri = savedUri;
                lastSavedMimeType = mimeType;
                lastSavedFileName = safeName;

                mainHandler.post(() -> {
                    Toast.makeText(activity, "Downloaded " + safeName, Toast.LENGTH_LONG).show();
                    showCompletedNotification(safeName, savedUri, mimeType);
                    notifyJs(true, safeName, displayPath);
                });
            } catch (Exception e) {
                final String errMsg = e.getMessage() != null ? e.getMessage() : "Unknown error";
                mainHandler.post(() -> {
                    Toast.makeText(activity, "Download failed: " + errMsg, Toast.LENGTH_LONG).show();
                    notifyJs(false, safeName, errMsg);
                });
            }
        }).start();
    }

    @JavascriptInterface
    public void openLastDownloadedFile() {
        mainHandler.post(() -> {
            if (lastSavedUri == null) {
                Toast.makeText(activity, "ဖွင့်ရန် ဖိုင်မရှိသေးပါ", Toast.LENGTH_SHORT).show();
                return;
            }
            try {
                Intent viewIntent = new Intent(Intent.ACTION_VIEW);
                viewIntent.setDataAndType(lastSavedUri, lastSavedMimeType);
                viewIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                activity.startActivity(Intent.createChooser(viewIntent, "ဖိုင်ဖွင့်ရန် App ရွေးပါ: " + lastSavedFileName));
            } catch (Exception e) {
                Toast.makeText(activity, "ဖိုင်ဖွင့်နိုင်သော App (Word / WPS) မတွေ့ရှိပါ", Toast.LENGTH_LONG).show();
            }
        });
    }

    @JavascriptInterface
    public void shareLastDownloadedFile() {
        mainHandler.post(() -> {
            if (lastSavedUri == null) {
                Toast.makeText(activity, "မျှဝေရန် ဖိုင်မရှိသေးပါ", Toast.LENGTH_SHORT).show();
                return;
            }
            try {
                Intent shareIntent = new Intent(Intent.ACTION_SEND);
                shareIntent.setType(lastSavedMimeType);
                shareIntent.putExtra(Intent.EXTRA_STREAM, lastSavedUri);
                shareIntent.putExtra(Intent.EXTRA_SUBJECT, lastSavedFileName);
                shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                activity.startActivity(Intent.createChooser(shareIntent, "ဖိုင်မျှဝေရန်: " + lastSavedFileName));
            } catch (Exception e) {
                Toast.makeText(activity, "ဖိုင်မျှဝေရာတွင် အဆင်မပြေပါ", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void showCompletedNotification(String fileName, Uri fileUri, String mimeType) {
        try {
            NotificationManager nm = (NotificationManager) activity.getSystemService(Context.NOTIFICATION_SERVICE);
            if (nm == null) return;

            Intent openIntent = new Intent(Intent.ACTION_VIEW);
            openIntent.setDataAndType(fileUri, mimeType);
            openIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);

            int flags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                flags |= PendingIntent.FLAG_IMMUTABLE;
            }
            PendingIntent pendingIntent = PendingIntent.getActivity(activity, (int) System.currentTimeMillis(), openIntent, flags);

            NotificationCompat.Builder builder = new NotificationCompat.Builder(activity, CHANNEL_ID)
                    .setSmallIcon(android.R.drawable.stat_sys_download_done)
                    .setContentTitle("Downloaded " + fileName)
                    .setContentText("Saved to Downloads/NovelFlow — Tap to open")
                    .setAutoCancel(true)
                    .setContentIntent(pendingIntent)
                    .setPriority(NotificationCompat.PRIORITY_DEFAULT);

            nm.notify((int) (System.currentTimeMillis() & 0xfffffff), builder.build());
        } catch (SecurityException ignored) {
            // Android 13+ notification permission not granted; Toast & file save still succeeded
        } catch (Exception ignored) {}
    }

    private void notifyJs(boolean success, String fileName, String detail) {
        String js = "if (window.onAndroidDownloadComplete) { window.onAndroidDownloadComplete("
                + success + ", "
                + JSONObject.quote(fileName) + ", "
                + JSONObject.quote(detail) + "); }";
        webView.evaluateJavascript(js, null);
    }
}
