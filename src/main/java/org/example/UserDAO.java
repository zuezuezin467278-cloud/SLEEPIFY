
package org.example;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;

public class UserDAO {

    // ===== Register =====
    public static boolean registerUser(
            String username,
            String email,
            String password
    ) throws Exception {

        String sql = """
                INSERT INTO sleepify_users
                (username, email, password_hash)
                VALUES (?, ?, ?)
                """;

        String passwordHash =
                PasswordUtil.hashPassword(password);

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt =
                     conn.prepareStatement(sql)) {

            pstmt.setString(1, username);
            pstmt.setString(2, email);
            pstmt.setString(3, passwordHash);

            return pstmt.executeUpdate() == 1;
        }
    }

    // ===== Get Username =====
    public static String getUsernameById(int userId)
            throws Exception {

        String sql = """
                SELECT username
                FROM sleepify_users
                WHERE user_id = ?
                """;

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt =
                     conn.prepareStatement(sql)) {

            pstmt.setInt(1, userId);

            try (ResultSet rs = pstmt.executeQuery()) {

                if (rs.next()) {
                    return rs.getString("username");
                }
            }
        }

        return null;
    }

    // ===== Login =====
    public static Integer checkLogin(
            String email,
            String password
    ) throws Exception {

        String sql = """
                SELECT user_id, password_hash
                FROM sleepify_users
                WHERE email = ?
                """;

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement pstmt =
                     conn.prepareStatement(sql)) {

            pstmt.setString(1, email);

            try (ResultSet rs = pstmt.executeQuery()) {

                if (!rs.next()) {
                    return null;
                }

                int userId = rs.getInt("user_id");
                String storedHash =
                        rs.getString("password_hash");

                if (PasswordUtil.verifyPassword(
                        password, storedHash)) {
                    return userId;
                }

                return null;
            }
        }
    }
}
