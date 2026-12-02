package org.example;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.sql.ResultSet;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.ArrayList;
import java.util.List;


public class WellnessDAO {

    // ウェルネス記録を保存する
    public static boolean saveWellness(
            int userId,
            String wellnessDate,
            boolean sunlight,
            boolean water,
            boolean stretch,
            boolean screen,
            boolean sleep) {

        String sql =
                "INSERT INTO wellness_logs " +
                        "(user_id, wellness_date, sunlight, water, " +
                        "stretch, screen, sleep) " +
                        "VALUES (?, ?, ?, ?, ?, ?, ?) " +
                        "ON DUPLICATE KEY UPDATE " +
                        "sunlight = VALUES(sunlight), " +
                        "water = VALUES(water), " +
                        "stretch = VALUES(stretch), " +
                        "screen = VALUES(screen), " +
                        "sleep = VALUES(sleep)";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setInt(1, userId);
            stmt.setString(2, wellnessDate);
            stmt.setBoolean(3, sunlight);
            stmt.setBoolean(4, water);
            stmt.setBoolean(5, stretch);
            stmt.setBoolean(6, screen);
            stmt.setBoolean(7, sleep);

            stmt.executeUpdate();

            return true;

        } catch (SQLException e) {

            e.printStackTrace();
            return false;

        }
    }

    // ウェルネス記録を取得する
    public static Map<String, Boolean> getWellness(
            int userId, String wellnessDate) {

        Map<String, Boolean> wellness =
                new LinkedHashMap<>();

        // 初期値
        wellness.put("sunlight", false);
        wellness.put("water", false);
        wellness.put("stretch", false);
        wellness.put("screen", false);
        wellness.put("sleep", false);

        String sql =
                "SELECT sunlight, water, stretch, screen, sleep " +
                        "FROM wellness_logs " +
                        "WHERE user_id = ? AND wellness_date = ?";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setInt(1, userId);
            stmt.setString(2, wellnessDate);

            try (ResultSet rs = stmt.executeQuery()) {

                if (rs.next()) {

                    wellness.put("sunlight",
                            rs.getBoolean("sunlight"));

                    wellness.put("water",
                            rs.getBoolean("water"));

                    wellness.put("stretch",
                            rs.getBoolean("stretch"));

                    wellness.put("screen",
                            rs.getBoolean("screen"));

                    wellness.put("sleep",
                            rs.getBoolean("sleep"));
                }
            }

        } catch (SQLException e) {

            e.printStackTrace();
            return null;

        }

        return wellness;
    }
    // デフォルトのウェルネス習慣を登録する
    public static boolean initializeDefaultHabits(int userId) {

        String sql =
                "INSERT INTO wellness_habits " +
                        "(user_id, habit_name, default_key, display_order) " +
                        "VALUES (?, ?, ?, ?) " +
                        "ON DUPLICATE KEY UPDATE habit_id = habit_id";

        String[][] defaultHabits = {
                {"朝日を浴びる", "sunlight"},
                {"こまめに水分をとる", "water"},
                {"軽いストレッチをする", "stretch"},
                {"寝る前にスマホを控える", "screen"},
                {"十分な睡眠をとる", "sleep"}
        };

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            for (int i = 0; i < defaultHabits.length; i++) {

                stmt.setInt(1, userId);
                stmt.setString(2, defaultHabits[i][0]);
                stmt.setString(3, defaultHabits[i][1]);
                stmt.setInt(4, i + 1);

                stmt.addBatch();
            }

            stmt.executeBatch();

            return true;

        } catch (SQLException e) {

            e.printStackTrace();
            return false;
        }
    }
    // ユーザーのウェルネス習慣を取得する
    public static List<Map<String, Object>> getHabits(
            int userId, String wellnessDate) {

        List<Map<String, Object>> habits = new ArrayList<>();

        String sql =
                "SELECT h.habit_id, h.habit_name, " +
                        "h.display_order, " +
                        "COALESCE(l.is_completed, 0) AS is_completed " +
                        "FROM wellness_habits h " +
                        "LEFT JOIN wellness_habit_logs l " +
                        "ON h.habit_id = l.habit_id " +
                        "AND l.log_date = ? " +
                        "WHERE h.user_id = ? " +
                        "AND h.is_active = TRUE " +
                        "ORDER BY h.display_order, h.habit_id";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, wellnessDate);
            stmt.setInt(2, userId);

            try (ResultSet rs = stmt.executeQuery()) {

                while (rs.next()) {

                    Map<String, Object> habit =
                            new LinkedHashMap<>();

                    habit.put("habitId",
                            rs.getInt("habit_id"));

                    habit.put("habitName",
                            rs.getString("habit_name"));

                    habit.put("displayOrder",
                            rs.getInt("display_order"));

                    habit.put("completed",
                            rs.getBoolean("is_completed"));

                    habits.add(habit);
                }
            }

            return habits;

        } catch (SQLException e) {

            e.printStackTrace();
            return null;
        }
    }
    // ウェルネス習慣を追加する
    public static boolean addHabit(
            int userId, String habitName) {

        if (habitName == null ||
                habitName.trim().isEmpty() ||
                habitName.trim().length() > 100) {
            return false;
        }

        String sql =
                "INSERT INTO wellness_habits " +
                        "(user_id, habit_name, display_order) " +
                        "VALUES (?, ?, 999)";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setInt(1, userId);
            stmt.setString(2, habitName.trim());

            return stmt.executeUpdate() > 0;

        } catch (SQLException e) {

            e.printStackTrace();
            return false;
        }
    }
    // ウェルネス習慣を編集する
    public static boolean updateHabit(
            int userId, int habitId, String habitName) {

        if (habitName == null ||
                habitName.trim().isEmpty() ||
                habitName.trim().length() > 100) {
            return false;
        }

        String sql =
                "UPDATE wellness_habits " +
                        "SET habit_name = ? " +
                        "WHERE habit_id = ? " +
                        "AND user_id = ? " +
                        "AND is_active = TRUE";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, habitName.trim());
            stmt.setInt(2, habitId);
            stmt.setInt(3, userId);

            return stmt.executeUpdate() > 0;

        } catch (SQLException e) {

            e.printStackTrace();
            return false;
        }
    }
    // ウェルネス習慣を非表示にする
    public static boolean deleteHabit(
            int userId, int habitId) {

        String sql =
                "UPDATE wellness_habits " +
                        "SET is_active = FALSE " +
                        "WHERE habit_id = ? " +
                        "AND user_id = ? " +
                        "AND is_active = TRUE";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setInt(1, habitId);
            stmt.setInt(2, userId);

            return stmt.executeUpdate() > 0;

        } catch (SQLException e) {

            e.printStackTrace();
            return false;
        }
    }
    // ウェルネス習慣の達成状況を保存する
    public static boolean saveHabitLog(
            int userId,
            int habitId,
            String wellnessDate,
            boolean completed) {

        String sql =
                "INSERT INTO wellness_habit_logs " +
                        "(habit_id, log_date, is_completed) " +
                        "SELECT habit_id, ?, ? " +
                        "FROM wellness_habits " +
                        "WHERE habit_id = ? " +
                        "AND user_id = ? " +
                        "AND is_active = TRUE " +
                        "ON DUPLICATE KEY UPDATE " +
                        "is_completed = VALUES(is_completed)";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, wellnessDate);
            stmt.setBoolean(2, completed);
            stmt.setInt(3, habitId);
            stmt.setInt(4, userId);

            int affectedRows = stmt.executeUpdate();

            if (affectedRows > 0) {
                return true;
            }

            // 同じ達成状況が保存されている場合も確認する
            String checkSql =
                    "SELECT 1 FROM wellness_habit_logs l " +
                            "JOIN wellness_habits h " +
                            "ON l.habit_id = h.habit_id " +
                            "WHERE h.habit_id = ? " +
                            "AND h.user_id = ? " +
                            "AND h.is_active = TRUE " +
                            "AND l.log_date = ? " +
                            "AND l.is_completed = ?";

            try (PreparedStatement check =
                         conn.prepareStatement(checkSql)) {

                check.setInt(1, habitId);
                check.setInt(2, userId);
                check.setString(3, wellnessDate);
                check.setBoolean(4, completed);

                try (ResultSet rs = check.executeQuery()) {
                    return rs.next();
                }
            }

        } catch (SQLException e) {

            e.printStackTrace();
            return false;
        }
    }
}