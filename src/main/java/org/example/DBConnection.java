package org.example;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public class DBConnection {
    // Database ၏ URL, Username နှင့် Password
    private static final String URL = "jdbc:mysql://localhost:3306/studbse?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC";
    private static final String USER = System.getenv("DB_USER");
    private static final String PASS = System.getenv("DB_PASSWORD");

    public static Connection getConnection() {
        Connection conn = null;
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
            conn = DriverManager.getConnection(URL, USER, PASS);
            System.out.println("✅ データベース接続成功！ (Database Connection Successful!)");
        } catch (ClassNotFoundException e) {
            System.out.println("❌ JDBC Driver が見つかりません。");
            e.printStackTrace();
        } catch (SQLException e) {
            System.out.println("❌ データベース接続失敗。");
            e.printStackTrace();
        }
        return conn;
    }

    // Connection စမ်းသပ်ရန် main method
    public static void main(String[] args) {
        getConnection();
    }
}
