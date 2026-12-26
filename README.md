# NovelFlow Studio (Android APK — HTML / CSS / JS + Java)

NovelFlow Studio ဝတ္ထုဘာသာပြန်နှင့် SQL Library စနစ်ကို **HTML / CSS / JavaScript** နှင့် **Android Java (WebView + Native Download Bridge)** ဖြင့် စုစည်းထားသော GitHub-ready Android Project ဖြစ်ပါသည်။

## ဖိုင်ဖွဲ့စည်းပုံ
- `app/src/main/assets/www/index.html` — Web UI (HTML)
- `app/src/main/assets/www/css/style.css` — စတိုင်နှင့် Layout (CSS)
- `app/src/main/assets/www/js/app.js` — ဘာသာပြန်၊ ဝေါဟာရရှာဖွေမှုနှင့် `AndroidBridge` ချိတ်ဆက်မှု (JavaScript)
- `app/src/main/java/com/novelflow/studio/MainActivity.java` — Android WebView နှင့် File Chooser (Java)
- `app/src/main/java/com/novelflow/studio/AndroidDownloadBridge.java` — `.doc` / `.txt` / `.sql` ဖိုင်များကို ဖုန်း `Downloads/NovelFlow/` ထဲသို့ တိုက်ရိုက်သိမ်းဆည်းပေးသော Java Bridge
- `.github/workflows/build-apk.yml` — GitHub ပေါ်တင်လိုက်ရုံဖြင့် `.apk` အလိုအလျောက် ထုတ်ပေးမည့် GitHub Actions workflow

## GitHub ပေါ်တင်၍ APK ထုတ်ယူနည်း
1. GitHub တွင် Repository အသစ်တစ်ခု ဖန်တီးပါ။
2. ဤ `.zip` ဖိုင်ကို ဖြည်ပြီး အထဲရှိ ဖိုင်အားလုံး (`.github/workflows/build-apk.yml` အပါအဝင်) ကို Repository ထဲသို့ Push / Upload လုပ်ပါ။
3. GitHub Repository ၏ **Actions** tab သို့ ဝင်ပြီး `Build NovelFlow Studio APK` workflow ပြီးဆုံးအောင် စောင့်ပါ။
4. ပြီးဆုံးပါက အောက်ဘက် **Artifacts** တွင် `NovelFlow-Studio-APK` ကို နှိပ်၍ `app-debug.apk` ကို ဒေါင်းလုဒ်ဆွဲပြီး ဖုန်းတွင် Install လုပ်နိုင်ပါပြီ။
