package org.example;

import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int userId = 1;

        // User ID ရှိမရှိ စစ်ဆေးခြင်း
        SleepDAO.ensureUserExists(userId);

        System.out.println("==========================================");
        System.out.println("      🌙 Sleepify - 睡眠チェッカー 🌙      ");
        System.out.println("==========================================");

        // 1. User ထံမှ အချက်အလက်များ ရယူခြင်း
        System.out.print("📅 日付を入力してください (YYYY-MM-DD): ");
        String sleepDate = scanner.nextLine();

        System.out.print("😴 就寝時間を入力してください (YYYY-MM-DD HH:MM:SS): ");
        String bedtime = scanner.nextLine();

        System.out.print("☀️ 起床時間を入力してください (YYYY-MM-DD HH:MM:SS): ");
        String wakeTime = scanner.nextLine();

        System.out.print("⏱️ 実際の睡眠時間を入力してください (例: 7.5): ");
        double actualHours = scanner.nextDouble();
        scanner.nextLine(); // Scanner buffer ရှင်းရန်

        System.out.print("👤 職業タイプを入力してください (student / worker): ");
        String userType = scanner.nextLine();

        // 2. Logic တွက်ချက်ခြင်း
        double targetHours = 8.0;
        double dailyDebt = Math.max(0, targetHours - actualHours);

        String mood = SleepService.getCharacterMood(actualHours);
        String warning = SleepService.calculateHealthWarning(actualHours, userType);

        System.out.println("\n----------------- 診断結果 -----------------");
        System.out.println("🎭 キャラクター状態 : " + mood);
        System.out.println("⚠️ 健康アドバイス   : " + warning);
        System.out.println("📊 睡眠負債 (欠損)  : " + dailyDebt + " 時間");
        System.out.println("-------------------------------------------");

        // 3. Database ထဲ သိမ်းဆည်းခြင်း
        System.out.println("\nデータベースへ保存中...");
        SleepDAO.saveSleepLog(userId, sleepDate, bedtime, wakeTime, actualHours, dailyDebt);

        System.out.println("\nアプリを終了します。おやすみなさい！ 💤");
        scanner.close();
    }
}