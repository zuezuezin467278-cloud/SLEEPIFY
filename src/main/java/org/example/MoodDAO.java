package org.example;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.SQLException;
import java.sql.ResultSet;

public class MoodDAO {

    public static boolean saveMood(
            int userId, String moodDate, String mood) {

        String sql =
                "INSERT INTO mood_logs (user_id, mood_date, mood) " +
                        "VALUES (?, ?, ?) " +
                        "ON DUPLICATE KEY UPDATE mood = VALUES(mood)";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setInt(1, userId);
            stmt.setString(2, moodDate);
            stmt.setString(3, mood);

            return stmt.executeUpdate() > 0;

        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }
    public static String getMood(int userId, String moodDate) {

        String sql =
                "SELECT mood FROM mood_logs " +
                        "WHERE user_id = ? AND mood_date = ?";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setInt(1, userId);
            stmt.setString(2, moodDate);

            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    return rs.getString("mood");
                }
            }

        } catch (SQLException e) {
            e.printStackTrace();
        }

        return null;
    }
}
