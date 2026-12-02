
package org.example;

import java.time.LocalDate;
import java.util.Arrays;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.sql.Date;
import java.sql.Time;

import java.sql.ResultSet;
import java.time.LocalDateTime;
import java.time.LocalTime;


// 睡眠スケジュールを管理するDAO
public class SleepScheduleDAO {

    // 睡眠予定をデータベースに保存
    public static boolean saveSchedule(
            int userId,
            String title,
            String startDate,
            String endDate,
            String bedtime,
            String wakeTime,
            String repeatType,
            String repeatDays
    ) {

        String sql = """
            INSERT INTO sleep_schedules
            (user_id, title, start_date, end_date,
             bedtime, wake_time, repeat_type, repeat_days)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """;

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setInt(1, userId);
            pstmt.setString(2, title);
            pstmt.setDate(3, Date.valueOf(startDate));

            if (endDate == null || endDate.isBlank()) {
                pstmt.setNull(4, java.sql.Types.DATE);
            } else {
                pstmt.setDate(4, Date.valueOf(endDate));
            }

            pstmt.setTime(5, Time.valueOf(bedtime + ":00"));
            pstmt.setTime(6, Time.valueOf(wakeTime + ":00"));

            pstmt.setString(7, repeatType);
            pstmt.setString(8, repeatDays);

            return pstmt.executeUpdate() > 0;

        } catch (SQLException | IllegalArgumentException e) {
            e.printStackTrace();
            return false;
        }

    }


    public static String getSchedules(int userId) {

        String sql = """
        SELECT schedule_id, title, start_date, end_date,
               bedtime, wake_time, repeat_type, repeat_days
        FROM sleep_schedules
        WHERE user_id = ? AND is_active = TRUE
        ORDER BY start_date ASC, schedule_id ASC
        """;

        StringBuilder json = new StringBuilder("[");
        boolean first = true;

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setInt(1, userId);

            try (java.sql.ResultSet rs = pstmt.executeQuery()) {

                while (rs.next()) {

                    if (!first) {
                        json.append(",");
                    }
                    first = false;

                    String title = rs.getString("title");
                    String safeTitle = title == null ? "" :
                            title.replace("\\", "\\\\")
                            .replace("\"", "\\\"")
                            .replace("\n", "\\n")
                            .replace("\r", "\\r")
                            .replace("\t", "\\t");

                    json.append("{")
                            .append("\"scheduleId\":")
                            .append(rs.getInt("schedule_id"))
                            .append(",\"title\":\"")
                            .append(safeTitle)
                            .append("\",\"startDate\":\"")
                            .append(rs.getDate("start_date"))
                            .append("\",\"endDate\":");

                    java.sql.Date endDate = rs.getDate("end_date");

                    if (endDate == null) {
                        json.append("null");
                    } else {
                        json.append("\"").append(endDate).append("\"");
                    }

                    json.append(",\"bedtime\":\"")
                            .append(rs.getTime("bedtime"))
                            .append("\",\"wakeTime\":\"")
                            .append(rs.getTime("wake_time"))
                            .append("\",\"repeatType\":\"")
                            .append(rs.getString("repeat_type"))
                            .append("\",\"repeatDays\":");

                    String repeatDays = rs.getString("repeat_days");

                    if (repeatDays == null) {
                        json.append("null");
                    } else {
                        json.append("\"").append(repeatDays).append("\"");
                    }

                    json.append("}");
                }
            }

        } catch (SQLException e) {
            e.printStackTrace();
            throw new RuntimeException("スケジュール取得失敗", e);
        }

        json.append("]");
        return json.toString();
    }

    // 指定日に睡眠予定が適用されるか確認
    public static boolean matchesSchedule(
            LocalDate date,
            LocalDate startDate,
            LocalDate endDate,
            String repeatType,
            String repeatDays) {

        if (date.isBefore(startDate)) {
            return false;
        }

        if (endDate != null && date.isAfter(endDate)) {
            return false;
        }

        if (repeatType == null) {
            return false;
        }

        switch (repeatType) {
            case "none":
                return date.equals(startDate);

            case "daily":
                return true;

            case "weekly":
                if (repeatDays == null ||
                        repeatDays.isBlank()) {
                    return false;
                }

                int dayOfWeek =
                        date.getDayOfWeek().getValue() % 7;

                return Arrays.stream(repeatDays.split(","))
                        .map(String::trim)
                        .anyMatch(day ->
                                day.equals(
                                        String.valueOf(dayOfWeek)));

            case "monthly":
                return date.getDayOfMonth()
                        == startDate.getDayOfMonth();

            default:
                return false;
        }
    }

    // 起床予定時刻を過ぎた睡眠予定を自動登録
    public static int generateAutoSleepLogs(int userId) {

        String sql = """
            SELECT start_date, end_date,
                   bedtime, wake_time,
                   repeat_type, repeat_days
            FROM sleep_schedules
            WHERE user_id = ?
              AND is_active = TRUE
            """;

        int savedCount = 0;
        LocalDateTime now = LocalDateTime.now();

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt =
                     conn.prepareStatement(sql)) {

            pstmt.setInt(1, userId);

            try (ResultSet rs = pstmt.executeQuery()) {

                while (rs.next()) {

                    LocalDate startDate =
                            rs.getDate("start_date").toLocalDate();

                    Date sqlEndDate = rs.getDate("end_date");
                    LocalDate endDate = sqlEndDate == null
                            ? null : sqlEndDate.toLocalDate();

                    LocalTime bedtime =
                            rs.getTime("bedtime").toLocalTime();

                    LocalTime wakeTime =
                            rs.getTime("wake_time").toLocalTime();

                    String repeatType =
                            rs.getString("repeat_type");

                    String repeatDays =
                            rs.getString("repeat_days");

                    // 初回は直近30日間を確認
                    LocalDate firstDate =
                            now.toLocalDate().minusDays(30);

                    if (firstDate.isBefore(startDate)) {
                        firstDate = startDate;
                    }

                    for (LocalDate date = firstDate;
                         !date.isAfter(now.toLocalDate());
                         date = date.plusDays(1)) {

                        if (!matchesSchedule(
                                date, startDate, endDate,
                                repeatType, repeatDays)) {
                            continue;
                        }

                        LocalDateTime sleepStart =
                                date.atTime(bedtime);

                        LocalDateTime sleepEnd =
                                date.atTime(wakeTime);

                        // 日付をまたぐ睡眠
                        if (!sleepEnd.isAfter(sleepStart)) {
                            sleepEnd = sleepEnd.plusDays(1);
                        }

                        // 起床予定時刻前は登録しない
                        if (sleepEnd.isAfter(now)) {
                            continue;
                        }

                        boolean saved =
                                SleepDAO.saveAutoSleepLog(
                                        userId,
                                        sleepStart,
                                        sleepEnd);

                        if (saved) {
                            savedCount++;
                        }
                    }
                }
            }

        } catch (Exception e) {
            e.printStackTrace();
            throw new RuntimeException(
                    "睡眠記録の自動生成に失敗しました", e);
        }

        return savedCount;
    }

    // =========================================
    // 睡眠予定を1件削除する（Soft Delete）
    // =========================================
    public static boolean deleteSchedule(
            int scheduleId,
            int userId
    ) {

        String sql = """
            UPDATE sleep_schedules
            SET is_active = FALSE
            WHERE schedule_id = ?
              AND user_id = ?
              AND is_active = TRUE
            """;

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {

            pstmt.setInt(1, scheduleId);
            pstmt.setInt(2, userId);

            return pstmt.executeUpdate() > 0;

        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }




}
