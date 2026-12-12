# 🍅 FocusTimer

> Pomodoro Timer cho deep work — tùy chỉnh dài/ngắn, thống kê streak, âm thanh nhắc, lịch sử phiên, ưu tiên chu kỳ.

[![CI](https://github.com/YOUR-USER/focus-timer/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR-USER/focus-timer/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

## ✨ Tính năng
- **3 chế độ** Focus / Nghỉ ngắn / Nghỉ dài (mặc định 25/5/15), tùy chỉnh trong giao diện
- **Chu kỳ 4 phiên**: sau 4 phiên focus, tự chuyển sang nghỉ dài
- **Vòng tròn tiến trình** chuẩn Pomodoro + timer trên tab (`<title>`)
- **Thống kê**: buổi hôm nay, tổng phiên, streak ngày, chu kỳ 0/4
- **Lịch sử phiên** gần nhất, âm thanh nhắc khi chuyển chế độ
- **Phím tắt**: `Space` bắt đầu/tạm dừng, `R` reset
- **Notifications** tùy chọn khi hoàn thành phiên
- **Auto-transition**: sau 1 phiên tự chuyển sang nghỉ ngắn/dài

## 🚀 Chạy nhanh
```bash
open index.html
# hoặc
python3 -m http.server 8080
```

## 🧪 Test
```bash
npm test    # node --test tests/
```

## 📁 Cấu trúc
```
focus-timer/
├── index.html
├── css/styles.css
├── js/utils.js     # formatTime, nextMode, computeStreak, progressRatio
├── js/app.js       # State machine, render, keyboard, persistence
├── tests/utils.test.js
├── .github/workflows/   # CI (test) + deploy (Pages)
├── package.json
└── README.md
```

## 📄 License
MIT
