# NEW YEAR 2027

সাতটি ফাইল একই ফোল্ডারে (repository-র root-এ) রাখুন। কোনো build লাগে না।

## শুধু Android ফোন দিয়ে deploy
1. সাতটি ফাইল ফোনে download করুন।
2. Chrome-এ github.com-এ sign in করুন, মেনু থেকে "Desktop site" চালু করুন।
3. New repository → নাম দিন (যেমন new-year-2027) → Public → Create।
4. "uploading an existing file" চাপুন, সাতটি ফাইল বেছে Commit করুন।
5. Settings → Pages → Deploy from a branch → main, / (root) → Save।
6. কয়েক মিনিট পর `https://USERNAME.github.io/new-year-2027/` খুলুন।

## Preview
GitHub Pages-এর লিংকেই preview করুন। Android-এ লোকাল ফাইল সরাসরি খুললে CSS/JS নাও লোড হতে পারে।

## Deploy-এর পর পরীক্ষা
- বাংলা ও ইংরেজি নাম, পাঁচটি category
- Copy, WhatsApp, Share, Sound বাটন
- অন্য ফোনে লিংক খোলা

## নির্ভরতা
Three.js r128 (cdnjs), 3D ফন্ট (jsDelivr), Google Fonts। Three.js বা WebGL না পেলে 2D fallback চলে।
