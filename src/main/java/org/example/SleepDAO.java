package org.example;

import java.sql.ResultSet;
import java.util.ArrayList;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.sql.Date;
import java.sql.Timestamp;
import java.time.LocalDateTime;


public class SleepDAO {

    // 睡眠ログをデータベースに保存するメソッド
    public static boolean saveSleepLog(int userId, String sleepDate, String bedtime, String wakeTime, double actualHours, double dailyDebt) {
        // သင့် Database Table Column နာမည်များအတိုင်း သုံးထားပါသည်
        String sql = "INSERT INTO sleep_logs (user_id, sleep_date, bedtime, wake_time, actual_hours, daily_debt) VALUES (?, ?, ?, ?, ?, ?)";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setInt(1, userId);
            pstmt.setDate(2, Date.valueOf(sleepDate)); // Format: "YYYY-MM-DD"
            pstmt.setTimestamp(3, Timestamp.valueOf(bedtime)); // Format: "YYYY-MM-DD HH:MM:SS"
            pstmt.setTimestamp(4, Timestamp.valueOf(wakeTime)); // Format: "YYYY-MM-DD HH:MM:SS"
            pstmt.setDouble(5, actualHours);
            pstmt.setDouble(6, dailyDebt);

            int rowsInserted = pstmt.executeUpdate();
            if (rowsInserted > 0) {
                System.out.println("✅ 睡眠データが正常に保存されました！ (Data Saved Successfully!)");
                return true;
            }
        } catch (SQLException e) {
            System.out.println("❌ データの保存に失敗しました。 (Data Save Failed)");
            e.printStackTrace();
        }
        return false;
    }
    // user_id မရှိသေးပါက sleepify_users ထဲသို့ အလိုအလျောက် User အရင်ထည့်ပေးမည့် Method
    public static void ensureUserExists(int userId) {
        String sql = "INSERT INTO sleepify_users (user_id, username, target_sleep_hours) VALUES (?, 'TestUser', 8.0) " +
                "ON DUPLICATE KEY UPDATE username=username";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setInt(1, userId);
            pstmt.executeUpdate();
        } catch (SQLException e) {
            e.printStackTrace();
        }
    }
        // MySQLから睡眠履歴を取得する
        public static String getSleepHistory(int userId) {

            String sql = """
             
        SELECT log_id, sleep_date, bedtime, wake_time,
        actual_hours, daily_debt, record_source
        FROM sleep_logs
        WHERE user_id = ?
        ORDER BY sleep_date DESC, log_id DESC
        LIMIT 30
        """;

            StringBuilder json = new StringBuilder("[");

            try (Connection conn = DBConnection.getConnection();
                 PreparedStatement pstmt = conn.prepareStatement(sql)) {

                pstmt.setInt(1, userId);

                try (ResultSet rs = pstmt.executeQuery()) {

                    boolean first = true;

                    while (rs.next()) {

                        if (!first) {
                            json.append(",");
                        }

                        first = false;

                        json.append("{")
                                .append("\"logId\":")
                                .append(rs.getInt("log_id"))
                                .append(",")
                                .append("\"sleepDate\":\"")
                                .append(rs.getDate("sleep_date"))
                                .append("\",")

                                .append("\"bedtime\":\"")
                                .append(rs.getTimestamp("bedtime"))
                                .append("\",")

                                .append("\"wakeTime\":\"")
                                .append(rs.getTimestamp("wake_time"))
                                .append("\",")

                                .append("\"actualHours\":")
                                .append(rs.getDouble("actual_hours"))
                                .append(",")

                                .append("\"dailyDebt\":")
                                .append(rs.getDouble("daily_debt"))
                                .append(",")
                                .append("\"recordSource\":\"")
                                .append(rs.getString("record_source"))
                                .append("\"")

                                .append("}");


//                                .append("\"dailyDebt\":")
//                                .append(rs.getDouble("daily_debt"))
//
//                                .append("}");
                    }
                }

            } catch (SQLException e) {
                e.printStackTrace();
                throw new RuntimeException("睡眠履歴の取得に失敗しました", e);
            }

            json.append("]");

            return json.toString();
        }

    // 指定したユーザーの睡眠ログを削除する
    public static boolean deleteSleepLog(int logId, int userId) {

        String sql = """
        DELETE FROM sleep_logs
        WHERE log_id = ? AND user_id = ?
        """;

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setInt(1, logId);
            pstmt.setInt(2, userId);

            int deletedRows = pstmt.executeUpdate();

            return deletedRows > 0;

        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    // 指定した日付に睡眠記録が存在するか確認
    public static boolean hasSleepLog(
            int userId, String sleepDate) {

        String sql = """
            SELECT 1
            FROM sleep_logs
            WHERE user_id = ?
              AND sleep_date = ?
            LIMIT 1
            """;

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt =
                     conn.prepareStatement(sql)) {

            pstmt.setInt(1, userId);
            pstmt.setDate(2, Date.valueOf(sleepDate));

            try (ResultSet rs = pstmt.executeQuery()) {
                return rs.next();
            }

        } catch (SQLException e) {
            throw new RuntimeException(
                    "睡眠記録の確認に失敗しました", e);
        }
    }

    // カレンダー予定から睡眠記録を自動保存
    public static boolean saveAutoSleepLog(
            int userId,
            LocalDateTime bedtime,
            LocalDateTime wakeTime) {

        String sleepDate = wakeTime.toLocalDate().toString();

        long minutes = java.time.Duration
                .between(bedtime, wakeTime).toMinutes();

        if (minutes <= 0 || minutes > 1440) {
            return false;
        }

        double hours = minutes / 60.0;
        double debt = Math.max(0, 8.0 - hours);

        String sql = """
            INSERT INTO sleep_logs
            (user_id, sleep_date, bedtime, wake_time,
             actual_hours, daily_debt, record_source)
            SELECT ?, ?, ?, ?, ?, ?, 'schedule'
            WHERE NOT EXISTS (
                SELECT 1 FROM (
                    SELECT log_id
                    FROM sleep_logs
                    WHERE user_id = ?
                      AND sleep_date = ?
                    LIMIT 1
                ) AS existing_record
            )
            """;

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt =
                     conn.prepareStatement(sql)) {

            pstmt.setInt(1, userId);
            pstmt.setDate(2,
                    Date.valueOf(sleepDate));
            pstmt.setTimestamp(3,
                    Timestamp.valueOf(bedtime));
            pstmt.setTimestamp(4,
                    Timestamp.valueOf(wakeTime));
            pstmt.setDouble(5, hours);
            pstmt.setDouble(6, debt);

            pstmt.setInt(7, userId);
            pstmt.setDate(8,
                    Date.valueOf(sleepDate));

            return pstmt.executeUpdate() > 0;

        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }



}
