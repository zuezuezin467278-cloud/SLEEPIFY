package org.example;

public class SleepService {

    // 睡眠時間とユーザータイプ（学生/社会人）に応じた健康警告メッセージの生成
    public static String calculateHealthWarning(double sleepHours, String userType) {
        if (sleepHours <= 5) {
            if ("student".equalsIgnoreCase(userType)) {
                return "⚠️ 警告: 睡眠時間が5時間未満です。集中力や記憶保持力が最大40%低下する可能性があります。";
            } else {
                return "⚠️ 警告: 睡眠時間が5時間未満です。バーンアウト（バーンアウト症候群）のリスクが高まり、業務効率が低下します。";
            }
        } else if (sleepHours < 7) {
            return "⚠️ 注意: 睡眠時間が不足しています。免疫力の低下に注意してください。";
        } else {
            return "✅ 良好: 充分な睡眠が取れています。エネルギー100%です！";
        }
    }

    // 睡眠時間に応じたキャラクター状態（Mood）の設定
    public static String getCharacterMood(double sleepHours) {
        if (sleepHours <= 5) {
            return "Sick 🤒 (体調不良 / エネルギーなし)";
        } else if (sleepHours < 7) {
            return "Sleepy 😴 (眠気あり)";
        } else {
            return "Energetic 🚀 (元気いっぱい)";
        }
    }
}



