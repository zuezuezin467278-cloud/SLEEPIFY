package org.example;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import com.sun.net.httpserver.HttpServer;
import com.sun.net.httpserver.HttpHandler;
import com.sun.net.httpserver.HttpExchange;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;

public class AppServer {

    public static void main(String[] args) throws IOException {
        HttpServer server = HttpServer.create(
                new InetSocketAddress(8080), 0
        );

        // HTML / CSS / JS files
        server.createContext("/", new StaticHandler());

        // Backend API
        server.createContext("/api/sleep", new SleepHandler());
        server.createContext("/api/history", new HistoryHandler());
        server.createContext("/api/sleep/delete", new DeleteSleepHandler());
        server.createContext("/api/register", new RegisterHandler());
        server.createContext("/api/login", new LoginHandler());
        server.createContext("/api/logout", new LogoutHandler());
        server.createContext("/api/me", new MeHandler());
        server.createContext("/api/schedule", new ScheduleHandler());
        server.createContext("/api/schedule/delete", new DeleteScheduleHandler());

        server.createContext("/api/mood", new MoodHandler());

        server.createContext("/api/wellness", new WellnessHandler());
        server.createContext("/api/wellness/habits",new CustomWellnessHandler());
        server.createContext("/api/wellness/habits/add",
                new CustomWellnessPostHandler());

        server.createContext("/api/wellness/habits/update",
                new CustomWellnessPostHandler());

        server.createContext("/api/wellness/habits/delete",
                new CustomWellnessPostHandler());

        server.createContext("/api/wellness/habits/check",
                new CustomWellnessPostHandler());
        server.setExecutor(null);
        System.out.println(
                "Sleepify Server: http://localhost:8080/"
        );
        server.start();
    }

    static class StaticHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange)
                throws IOException {

            String path = exchange.getRequestURI().getPath();

            if (path.equals("/")) {
                path = "/login.html";

            }

            // ログインしていない場合はDashboardへのアクセスを禁止
            if (path.equals("/index.html")) {

                Integer userId =
                        SessionManager.getLoggedInUser(exchange);

                if (userId == null) {

                    exchange.getResponseHeaders().set(
                            "Location", "/login.html"
                    );

                    exchange.sendResponseHeaders(302, -1);
                    exchange.close();
                    return;
                }
            }


            Path root = Paths.get(
                    "src", "main", "resources", "static"
            ).toAbsolutePath().normalize();

            Path file = root.resolve(path.substring(1))
                    .normalize();

            if (!file.startsWith(root) ||
                    !Files.isRegularFile(file)) {
                byte[] notFound =
                        "404 Not Found".getBytes("UTF-8");
                exchange.sendResponseHeaders(404, notFound.length);
                try (OutputStream os =
                             exchange.getResponseBody()) {
                    os.write(notFound);
                }
                return;
            }

            String type = "text/plain; charset=UTF-8";
            String name = file.getFileName().toString();

            if (name.endsWith(".html")) {
                type = "text/html; charset=UTF-8";
            } else if (name.endsWith(".css")) {
                type = "text/css; charset=UTF-8";
            } else if (name.endsWith(".js")) {
                type = "application/javascript; charset=UTF-8";
            }

            byte[] content = Files.readAllBytes(file);
            exchange.getResponseHeaders()
                    .set("Content-Type", type);
            exchange.sendResponseHeaders(200, content.length);

            try (OutputStream os =
                         exchange.getResponseBody()) {
                os.write(content);
            }
        }
    }

    static class SleepHandler implements HttpHandler {

        @Override
        public void handle(HttpExchange exchange) throws IOException {

            exchange.getResponseHeaders().set(
                    "Access-Control-Allow-Origin", "*");
            exchange.getResponseHeaders().set(
                    "Access-Control-Allow-Methods", "GET, POST, OPTIONS");
            exchange.getResponseHeaders().set(
                    "Access-Control-Allow-Headers", "Content-Type");

            String method = exchange.getRequestMethod();
            String json;
            int statusCode = 200;

            if ("OPTIONS".equalsIgnoreCase(method)) {
                exchange.sendResponseHeaders(204, -1);
                exchange.close();
                return;
            }

            if ("GET".equalsIgnoreCase(method)) {
                json = "{\"status\":\"success\","
                        + "\"message\":\"Sleepify Backend Connected!\"}";

            } else if ("POST".equalsIgnoreCase(method)) {
                try {
                    Integer userId = SessionManager.getLoggedInUser(exchange);

                    if (userId == null) {
                        throw new SecurityException("Login required");
                    }
                    String body = new String(
                            exchange.getRequestBody().readAllBytes(),
                            StandardCharsets.UTF_8
                    );

                    java.util.Map<String, String> params =
                            new java.util.HashMap<>();

                    for (String pair : body.split("&")) {
                        String[] parts = pair.split("=", 2);

                        if (parts.length == 2) {
                            params.put(
                                    java.net.URLDecoder.decode(
                                            parts[0], StandardCharsets.UTF_8),
                                    java.net.URLDecoder.decode(
                                            parts[1], StandardCharsets.UTF_8)
                            );
                        }
                    }

                    String sleepDate = params.get("sleepDate");
                    String bedtime = params.get("bedtime");
                    String wakeTime = params.get("wakeTime");

                    LocalDateTime start = LocalDateTime.parse(bedtime);
                    LocalDateTime end = LocalDateTime.parse(wakeTime);

                    long minutes = java.time.Duration
                            .between(start, end).toMinutes();

                    if (sleepDate == null ||
                            !sleepDate.equals(end.toLocalDate().toString()) ||
                            minutes <= 0 || minutes > 1440) {
                        throw new IllegalArgumentException("Invalid sleep record");
                    }

                    double actualHours = minutes / 60.0;

                    // TestUser (user_id = 1) の目標睡眠時間
                    double dailyDebt = Math.max(0, 8.0 - actualHours);

                    boolean saved = SleepDAO.saveSleepLog(
                            userId,

                            sleepDate,
                            start.toString().replace("T", " ") +
                                    (start.getSecond() == 0 ? ":00" : ""),
                            end.toString().replace("T", " ") +
                                    (end.getSecond() == 0 ? ":00" : ""),
                            actualHours,
                            dailyDebt
                    );

                    if (saved) {
                        json = "{\"status\":\"success\","
                                + "\"message\":\"睡眠記録を保存しました ♡\"}";
                    } else {
                        statusCode = 500;
                        json = "{\"status\":\"error\","
                                + "\"message\":\"保存に失敗しました\"}";
                    }

                } catch (SecurityException e) {
                    statusCode = 401;
                    json = "{\"status\":\"error\","
                            + "\"message\":\"ログインしてください\"}";

                } catch (Exception e) {
                    statusCode = 400;
                    json = "{\"status\":\"error\","
                            + "\"message\":\"入力内容を確認してください\"}";
                }

            } else {
                statusCode = 405;
                json = "{\"status\":\"error\","
                        + "\"message\":\"Method not allowed\"}";
            }

            byte[] response = json.getBytes(StandardCharsets.UTF_8);

            exchange.getResponseHeaders().set(
                    "Content-Type", "application/json; charset=UTF-8");

            exchange.sendResponseHeaders(statusCode, response.length);

            try (OutputStream os = exchange.getResponseBody()) {
                Integer userId = SessionManager.getLoggedInUser(exchange);

                if (userId == null) {
                    throw new SecurityException("Login required");
                }
                os.write(response);
            }
        }
    }

    // 睡眠履歴を取得するAPI
    static class HistoryHandler implements HttpHandler {

        @Override
        public void handle(HttpExchange exchange) throws IOException {

            exchange.getResponseHeaders()
                    .set("Content-Type", "application/json; charset=UTF-8");

            exchange.getResponseHeaders()
                    .set("Access-Control-Allow-Origin", "*");

            if (!"GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(405, -1);
                exchange.close();
                return;
            }

            String response;
            int statusCode = 200;


            Integer userId = SessionManager.getLoggedInUser(exchange);

            if (userId == null) {
                statusCode = 401;
                response = "{\"status\":\"error\","
                        + "\"message\":\"ログインしてください\"}";

            } else {
                try {

                    // 保存済みの睡眠記録だけを取得する
                    // 予定から実際の睡眠記録を自動生成しない
                    response = SleepDAO.getSleepHistory(userId);

                } catch (Exception e) {
                    e.printStackTrace();
                    response = "{\"status\":\"error\","
                            + "\"message\":\"履歴の取得に失敗しました\"}";
                    statusCode = 500;
                }
            }


            byte[] bytes = response.getBytes(StandardCharsets.UTF_8);

            exchange.sendResponseHeaders(statusCode, bytes.length);

            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        }
    }

    // 睡眠履歴削除API
    static class DeleteSleepHandler implements HttpHandler {

        @Override
        public void handle(HttpExchange exchange) throws IOException {

            exchange.getResponseHeaders().set(
                    "Content-Type", "application/json; charset=UTF-8");
            exchange.getResponseHeaders().set(
                    "Cache-Control", "no-store");

            int statusCode;
            String response;



            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                statusCode = 405;
                response = "{\"status\":\"error\",\"message\":\"GETまたはPOSTのみ利用できます\"}";


            }
            else if (!"http://localhost:8080".equals(
                        exchange.getRequestHeaders().getFirst("Origin"))) {

                    statusCode = 403;
                    response = "{\"status\":\"error\","
                            + "\"message\":\"リクエストが許可されていません\"}";

                } else {

                    Integer userId =
                            SessionManager.getLoggedInUser(exchange);

                    if (userId == null) {
                        statusCode = 401;
                        response = "{\"status\":\"error\","
                                + "\"message\":\"ログインしてください\"}";

                    } else {
                        try {
                            byte[] bodyBytes = exchange.getRequestBody()
                                    .readNBytes(1025);

                            if (bodyBytes.length > 1024) {
                                throw new IllegalArgumentException();
                            }

                            String body = new String(
                                    bodyBytes, StandardCharsets.UTF_8);

                            java.util.Map<String, String> params =
                                    new java.util.HashMap<>();

                            for (String pair : body.split("&")) {
                                String[] parts = pair.split("=", 2);

                                if (parts.length == 2) {
                                    params.put(
                                            java.net.URLDecoder.decode(
                                                    parts[0], StandardCharsets.UTF_8),
                                            java.net.URLDecoder.decode(
                                                    parts[1], StandardCharsets.UTF_8)
                                    );
                                }
                            }

                            int logId = Integer.parseInt(
                                    params.get("logId"));

                            if (logId <= 0) {
                                throw new IllegalArgumentException();
                            }

                            boolean deleted =
                                    SleepDAO.deleteSleepLog(logId, userId);

                            if (deleted) {
                                statusCode = 200;
                                response = "{\"status\":\"success\","
                                        + "\"message\":\"睡眠記録を削除しました ♡\"}";
                            } else {
                                statusCode = 404;
                                response = "{\"status\":\"error\","
                                        + "\"message\":\"記録が見つかりません\"}";
                            }

                        } catch (IllegalArgumentException e) {
                            statusCode = 400;
                            response = "{\"status\":\"error\","
                                    + "\"message\":\"入力内容を確認してください\"}";

                        } catch (Exception e) {
                            e.printStackTrace();
                            statusCode = 500;
                            response = "{\"status\":\"error\","
                                    + "\"message\":\"サーバーエラーが発生しました\"}";
                        }
                    }
                }

                byte[] bytes = response.getBytes(StandardCharsets.UTF_8);

                exchange.sendResponseHeaders(statusCode, bytes.length);

                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(bytes);
                }
            }
        }

        // 新規会員登録API
        static class RegisterHandler implements HttpHandler {

            @Override
            public void handle(HttpExchange exchange) throws IOException {

                exchange.getResponseHeaders().set(
                        "Content-Type",
                        "application/json; charset=UTF-8"
                );

                String response;
                int statusCode;

                if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                    statusCode = 405;
                    response = "{\"status\":\"error\","
                            + "\"message\":\"POSTのみ利用できます\"}";

                } else {
                    try {
                        String contentType = exchange.getRequestHeaders()
                                .getFirst("Content-Type");

                        if (contentType == null ||
                                !contentType.toLowerCase(java.util.Locale.ROOT)
                                        .startsWith("application/x-www-form-urlencoded")) {
                            throw new IllegalArgumentException("Invalid Content-Type");
                        }

                        String body = new String(
                                exchange.getRequestBody().readNBytes(8193),
                                StandardCharsets.UTF_8
                        );

                        if (body.getBytes(StandardCharsets.UTF_8).length > 8192) {
                            throw new IllegalArgumentException("Request too large");
                        }

                        java.util.Map<String, String> params =
                                new java.util.HashMap<>();

                        for (String pair : body.split("&")) {
                            String[] parts = pair.split("=", 2);

                            if (parts.length == 2) {
                                params.put(
                                        java.net.URLDecoder.decode(
                                                parts[0], StandardCharsets.UTF_8),
                                        java.net.URLDecoder.decode(
                                                parts[1], StandardCharsets.UTF_8)
                                );
                            }
                        }

                        String username = params.get("username");
                        String email = params.get("email");
                        String password = params.get("password");

                        if (username == null || email == null || password == null ||
                                username.isBlank() ||
                                username.length() > 50 ||
                                email.length() > 255 ||
                                !email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$") ||
                                password.length() < 12 ||
                                password.length() > 128) {

                            statusCode = 400;
                            response = "{\"status\":\"error\","
                                    + "\"message\":\"入力内容を確認してください\"}";

                        } else {
                            boolean saved = UserDAO.registerUser(
                                    username.trim(),
                                    email.trim(),
                                    password
                            );

                            if (saved) {
                                statusCode = 201;
                                response = "{\"status\":\"success\","
                                        + "\"message\":\"登録できたよ ♡\"}";
                            } else {
                                statusCode = 500;
                                response = "{\"status\":\"error\","
                                        + "\"message\":\"登録に失敗しました\"}";
                            }
                        }

                    } catch (java.sql.SQLIntegrityConstraintViolationException e) {
                        statusCode = 409;
                        response = "{\"status\":\"error\","
                                + "\"message\":\"このメールアドレスは登録済みです\"}";

                    } catch (IllegalArgumentException e) {
                        statusCode = 400;
                        response = "{\"status\":\"error\","
                                + "\"message\":\"入力内容を確認してください\"}";

                    } catch (Exception e) {
                        e.printStackTrace();
                        statusCode = 500;
                        response = "{\"status\":\"error\","
                                + "\"message\":\"サーバーエラーが発生しました\"}";
                    }
                }

                byte[] bytes = response.getBytes(StandardCharsets.UTF_8);

                exchange.getResponseHeaders().set(
                        "Cache-Control", "no-store"
                );
                exchange.sendResponseHeaders(statusCode, bytes.length);

                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(bytes);
                }
            }  // RegisterHandler ရဲ့ handle() ကို ပိတ်မယ်
        }      // RegisterHandler class ကို ပိတ်မယ်


        // ログインAPI
        static class LoginHandler implements HttpHandler {

            @Override
            public void handle(HttpExchange exchange) throws IOException {

                exchange.getResponseHeaders().set(
                        "Content-Type",
                        "application/json; charset=UTF-8"
                );
                exchange.getResponseHeaders().set(
                        "Cache-Control", "no-store"
                );

                int statusCode;
                String response;

                if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                    statusCode = 405;
                    response = "{\"status\":\"error\","
                            + "\"message\":\"POSTのみ利用できます\"}";

                } else {
                    try {
                        String contentType = exchange.getRequestHeaders()
                                .getFirst("Content-Type");

                        if (contentType == null ||
                                !contentType.toLowerCase(java.util.Locale.ROOT)
                                        .startsWith("application/x-www-form-urlencoded")) {
                            throw new IllegalArgumentException("Invalid Content-Type");
                        }

                        byte[] bodyBytes = exchange.getRequestBody()
                                .readNBytes(8193);

                        if (bodyBytes.length > 8192) {
                            throw new IllegalArgumentException("Request too large");
                        }

                        String body = new String(
                                bodyBytes, StandardCharsets.UTF_8
                        );

                        java.util.Map<String, String> params =
                                new java.util.HashMap<>();

                        for (String pair : body.split("&")) {
                            String[] parts = pair.split("=", 2);

                            if (parts.length == 2) {
                                params.put(
                                        java.net.URLDecoder.decode(
                                                parts[0], StandardCharsets.UTF_8),
                                        java.net.URLDecoder.decode(
                                                parts[1], StandardCharsets.UTF_8)
                                );
                            }
                        }

                        String email = params.get("email");
                        String password = params.get("password");

                        if (email == null || password == null ||
                                email.isBlank() ||
                                email.length() > 255 ||
                                password.isEmpty() ||
                                password.length() > 128) {
                            throw new IllegalArgumentException("Invalid input");
                        }

                        Integer userId = UserDAO.checkLogin(
                                email.trim(), password
                        );

                        if (userId != null) {
                            String token =
                                    SessionManager.createSession(userId);

                            SessionManager.setSessionCookie(
                                    exchange, token
                            );

                            statusCode = 200;
                            response = "{\"status\":\"success\","
                                    + "\"message\":\"ログインできたよ ♡\"}";

                        } else {
                            statusCode = 401;
                            response = "{\"status\":\"error\","
                                    + "\"message\":\"メールアドレスまたはパスワードが違います\"}";
                        }

                    } catch (IllegalArgumentException e) {
                        statusCode = 400;
                        response = "{\"status\":\"error\","
                                + "\"message\":\"入力内容を確認してください\"}";

                    } catch (Exception e) {
                        e.printStackTrace();
                        statusCode = 500;
                        response = "{\"status\":\"error\","
                                + "\"message\":\"サーバーエラーが発生しました\"}";
                    }
                }

                byte[] bytes = response.getBytes(StandardCharsets.UTF_8);

                exchange.sendResponseHeaders(statusCode, bytes.length);

                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(bytes);
                }
            }
        }

        // ログアウトAPI
        static class LogoutHandler implements HttpHandler {

            @Override
            public void handle(HttpExchange exchange) throws IOException {

                exchange.getResponseHeaders().set(
                        "Content-Type",
                        "application/json; charset=UTF-8"
                );
                exchange.getResponseHeaders().set(
                        "Cache-Control", "no-store"
                );

                String response;
                int statusCode;

                if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {

                    statusCode = 405;
                    response = "{\"status\":\"error\","
                            + "\"message\":\"POSTのみ利用できます\"}";

                } else {

                    String origin = exchange.getRequestHeaders()
                            .getFirst("Origin");

                    // ローカル開発環境の同一オリジンのみ許可
                    if (!"http://localhost:8080".equals(origin)) {

                        statusCode = 403;
                        response = "{\"status\":\"error\","
                                + "\"message\":\"リクエストが許可されていません\"}";

                    } else {

                        SessionManager.logout(exchange);

                        statusCode = 200;
                        response = "{\"status\":\"success\","
                                + "\"message\":\"ログアウトしました ♡\"}";
                    }
                }

                byte[] bytes = response.getBytes(StandardCharsets.UTF_8);

                exchange.sendResponseHeaders(statusCode, bytes.length);

                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(bytes);
                }

            }
        }

        // ログイン状態確認API
        static class MeHandler implements HttpHandler {

            @Override
            public void handle(HttpExchange exchange) throws IOException {

                exchange.getResponseHeaders().set(
                        "Content-Type", "application/json; charset=UTF-8"
                );
                exchange.getResponseHeaders().set(
                        "Cache-Control", "no-store"
                );

                int statusCode;
                String response;

                if (!"GET".equalsIgnoreCase(exchange.getRequestMethod())) {
                    statusCode = 405;
                    response = "{\"status\":\"error\","
                            + "\"message\":\"GETのみ利用できます\"}";

                } else {
                    Integer userId =
                            SessionManager.getLoggedInUser(exchange);

                    if (userId == null) {
                        statusCode = 401;
                        response = "{\"loggedIn\":false}";
                    } else {
                        try {
                            String username = UserDAO.getUsernameById(userId);

                            if (username == null) {
                                statusCode = 404;
                                response = "{\"loggedIn\":false}";
                            } else {
                                statusCode = 200;

                                String safeUsername = username
                                        .replace("\\", "\\\\")
                                        .replace("\"", "\\\"")
                                        .replace("\n", "\\n")
                                        .replace("\r", "\\r")
                                        .replace("\t", "\\t");

                                response = "{\"loggedIn\":true,"
                                        + "\"username\":\"" + safeUsername + "\"}";
                            }

                        } catch (Exception e) {
                            e.printStackTrace();
                            statusCode = 500;
                            response = "{\"status\":\"error\"}";
                        }
                    }
                }

                byte[] bytes = response.getBytes(StandardCharsets.UTF_8);

                exchange.sendResponseHeaders(statusCode, bytes.length);

                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(bytes);
                }
            }
        }


        // 睡眠スケジュール保存API
        static class ScheduleHandler implements HttpHandler {

            @Override
            public void handle(HttpExchange exchange) throws IOException {

                exchange.getResponseHeaders().set(
                        "Content-Type", "application/json; charset=UTF-8");
                exchange.getResponseHeaders().set(
                        "Cache-Control", "no-store");

                int statusCode;
                String response;


                if ("GET".equalsIgnoreCase(exchange.getRequestMethod())) {

                    Integer userId = SessionManager.getLoggedInUser(exchange);

                    if (userId == null) {
                        statusCode = 401;
                        response = "{\"status\":\"error\",\"message\":\"ログインしてください\"}";
                    } else {
                        try {
                            response = SleepScheduleDAO.getSchedules(userId);
                            statusCode = 200;
                        } catch (Exception e) {
                            e.printStackTrace();
                            statusCode = 500;
                            response = "{\"status\":\"error\",\"message\":\"取得に失敗しました\"}";
                        }
                    }

                } else if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                    statusCode = 405;
                    response = "{\"status\":\"error\",\"message\":\"GETまたはPOSTのみ利用できます\"}";
                } else if (!"http://localhost:8080".equals(
                        exchange.getRequestHeaders().getFirst("Origin"))) {

                    statusCode = 403;
                    response = "{\"status\":\"error\",\"message\":\"リクエストが許可されていません\"}";

                } else {

                    Integer userId =
                            SessionManager.getLoggedInUser(exchange);

                    if (userId == null) {
                        statusCode = 401;
                        response = "{\"status\":\"error\",\"message\":\"ログインしてください\"}";

                    } else {
                        try {
                            byte[] bodyBytes = exchange.getRequestBody()
                                    .readNBytes(8193);

                            if (bodyBytes.length > 8192) {
                                throw new IllegalArgumentException();
                            }

                            String contentType = exchange.getRequestHeaders()
                                    .getFirst("Content-Type");

                            if (contentType == null ||
                                    !contentType.toLowerCase(java.util.Locale.ROOT)
                                            .startsWith("application/x-www-form-urlencoded")) {
                                throw new IllegalArgumentException();
                            }

                            String body = new String(
                                    bodyBytes, StandardCharsets.UTF_8);

                            java.util.Map<String, String> params =
                                    new java.util.HashMap<>();

                            for (String pair : body.split("&")) {
                                String[] parts = pair.split("=", 2);

                                if (parts.length == 2) {
                                    params.put(
                                            java.net.URLDecoder.decode(
                                                    parts[0], StandardCharsets.UTF_8),
                                            java.net.URLDecoder.decode(
                                                    parts[1], StandardCharsets.UTF_8)
                                    );
                                }
                            }

                            String title = params.getOrDefault("title", "睡眠予定");
                            String startDate = params.get("startDate");
                            String endDate = params.get("endDate");
                            String bedtime = params.get("bedtime");
                            String wakeTime = params.get("wakeTime");
                            String repeatType = params.get("repeatType");
                            String repeatDays = params.get("repeatDays");

                            // 入力チェック
                            java.time.LocalDate start =
                                    java.time.LocalDate.parse(startDate);

                            if (endDate != null && !endDate.isBlank() &&
                                    java.time.LocalDate.parse(endDate).isBefore(start)) {
                                throw new IllegalArgumentException();
                            }

                            java.time.LocalTime.parse(bedtime);
                            java.time.LocalTime.parse(wakeTime);

                            if (title.isBlank() || title.length() > 100 ||
                                    !java.util.Set.of("none", "daily", "weekly", "monthly")
                                            .contains(repeatType)) {
                                throw new IllegalArgumentException();
                            }

                            if ("weekly".equals(repeatType) &&
                                    (repeatDays == null || repeatDays.isBlank())) {
                                throw new IllegalArgumentException();
                            }

                            boolean saved = SleepScheduleDAO.saveSchedule(
                                    userId, title, startDate, endDate,
                                    bedtime, wakeTime, repeatType, repeatDays
                            );

                            if (saved) {
                                statusCode = 201;
                                response = "{\"status\":\"success\","
                                        + "\"message\":\"睡眠予定を保存しました ♡\"}";
                            } else {
                                statusCode = 500;
                                response = "{\"status\":\"error\","
                                        + "\"message\":\"保存に失敗しました\"}";
                            }

                        } catch (java.time.format.DateTimeParseException |
                                 IllegalArgumentException e) {

                            statusCode = 400;
                            response = "{\"status\":\"error\","
                                    + "\"message\":\"入力内容を確認してください\"}";

                        } catch (Exception e) {
                            e.printStackTrace();
                            statusCode = 500;
                            response = "{\"status\":\"error\","
                                    + "\"message\":\"サーバーエラーが発生しました\"}";
                        }
                    }
                }

                byte[] bytes = response.getBytes(StandardCharsets.UTF_8);
                exchange.sendResponseHeaders(statusCode, bytes.length);

                try (OutputStream os = exchange.getResponseBody()) {
                    os.write(bytes);
                }
            }
        }

    // =========================================
    // 睡眠予定を1件削除するAPI
    // POST /api/schedule/delete
    // =========================================
    static class DeleteScheduleHandler implements HttpHandler {

        @Override
        public void handle(HttpExchange exchange) throws IOException {

            exchange.getResponseHeaders().set(
                    "Content-Type", "application/json; charset=UTF-8");
            exchange.getResponseHeaders().set(
                    "Cache-Control", "no-store");

            int statusCode;
            String response;

            if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {

                statusCode = 405;
                response = "{\"status\":\"error\",\"message\":\"POSTのみ利用できます\"}";

            } else if (!"http://localhost:8080".equals(
                    exchange.getRequestHeaders().getFirst("Origin"))) {

                statusCode = 403;
                response = "{\"status\":\"error\",\"message\":\"許可されていないリクエストです\"}";

            } else {

                Integer userId =
                        SessionManager.getLoggedInUser(exchange);

                if (userId == null) {

                    statusCode = 401;
                    response = "{\"status\":\"error\",\"message\":\"ログインしてください\"}";

                } else {

                    try {
                        String contentType = exchange.getRequestHeaders()
                                .getFirst("Content-Type");

                        if (contentType == null ||
                                !contentType.toLowerCase(java.util.Locale.ROOT)
                                        .startsWith("application/x-www-form-urlencoded")) {
                            throw new IllegalArgumentException();
                        }

                        byte[] bodyBytes = exchange.getRequestBody()
                                .readNBytes(1025);

                        if (bodyBytes.length > 1024) {
                            throw new IllegalArgumentException();
                        }

                        String body = new String(
                                bodyBytes, StandardCharsets.UTF_8);

                        java.util.Map<String, String> params =
                                new java.util.HashMap<>();

                        for (String pair : body.split("&")) {
                            String[] parts = pair.split("=", 2);

                            if (parts.length == 2) {
                                params.put(
                                        java.net.URLDecoder.decode(
                                                parts[0], StandardCharsets.UTF_8),
                                        java.net.URLDecoder.decode(
                                                parts[1], StandardCharsets.UTF_8)
                                );
                            }
                        }

                        int scheduleId = Integer.parseInt(
                                params.get("scheduleId"));

                        if (scheduleId <= 0) {
                            throw new IllegalArgumentException();
                        }

                        boolean deleted = SleepScheduleDAO.deleteSchedule(
                                scheduleId, userId);

                        if (deleted) {
                            statusCode = 200;
                            response = "{\"status\":\"success\","
                                    + "\"message\":\"睡眠予定を削除しました ♡\"}";
                        } else {
                            statusCode = 404;
                            response = "{\"status\":\"error\","
                                    + "\"message\":\"予定が見つかりません\"}";
                        }

                    } catch (IllegalArgumentException e) {

                        statusCode = 400;
                        response = "{\"status\":\"error\","
                                + "\"message\":\"入力内容を確認してください\"}";

                    } catch (Exception e) {

                        e.printStackTrace();
                        statusCode = 500;
                        response = "{\"status\":\"error\","
                                + "\"message\":\"サーバーエラーが発生しました\"}";
                    }
                }
            }

            byte[] bytes = response.getBytes(StandardCharsets.UTF_8);

            exchange.sendResponseHeaders(statusCode, bytes.length);

            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        }
    }

        // =========================================
// ウェルネス記録API
// GET / POST /api/wellness
// =========================================

        static class WellnessHandler implements HttpHandler {

            @Override
            public void handle(HttpExchange exchange) throws IOException {

                exchange.getResponseHeaders().set(
                        "Content-Type", "application/json; charset=UTF-8");

                exchange.getResponseHeaders().set(
                        "Cache-Control", "no-store");

                int statusCode;
                String response;

                String method = exchange.getRequestMethod();

                Integer userId =
                        SessionManager.getLoggedInUser(exchange);

                String today = java.time.LocalDate.now(
                        java.time.ZoneId.of("Asia/Tokyo")
                ).toString();

                if (userId == null) {

                    statusCode = 401;
                    response = "{\"status\":\"error\","
                            + "\"message\":\"ログインしてください\"}";

                } else if ("GET".equalsIgnoreCase(method)) {

                    // 今日の記録を取得する
                    java.util.Map<String, Boolean> wellness =
                            WellnessDAO.getWellness(userId, today);

                    if (wellness == null) {

                        statusCode = 500;
                        response = "{\"status\":\"error\","
                                + "\"message\":\"取得に失敗しました\"}";

                    } else {

                        statusCode = 200;

                        response = "{\"status\":\"success\","
                                + "\"wellnessDate\":\"" + today + "\","
                                + "\"sunlight\":" + wellness.get("sunlight") + ","
                                + "\"water\":" + wellness.get("water") + ","
                                + "\"stretch\":" + wellness.get("stretch") + ","
                                + "\"screen\":" + wellness.get("screen") + ","
                                + "\"sleep\":" + wellness.get("sleep")
                                + "}";
                    }

                } else if (!"POST".equalsIgnoreCase(method)) {

                    statusCode = 405;
                    response = "{\"status\":\"error\","
                            + "\"message\":\"GETまたはPOSTのみ利用できます\"}";

                } else if (!"http://localhost:8080".equals(
                        exchange.getRequestHeaders().getFirst("Origin"))) {

                    statusCode = 403;
                    response = "{\"status\":\"error\","
                            + "\"message\":\"許可されていないリクエストです\"}";

                } else {

                    try {

                        String contentType = exchange.getRequestHeaders()
                                .getFirst("Content-Type");

                        if (contentType == null ||
                                !contentType.toLowerCase(java.util.Locale.ROOT)
                                        .startsWith("application/x-www-form-urlencoded")) {

                            throw new IllegalArgumentException();
                        }

                        byte[] bodyBytes = exchange.getRequestBody()
                                .readNBytes(1025);

                        if (bodyBytes.length > 1024) {

                            throw new IllegalArgumentException();
                        }

                        String body = new String(
                                bodyBytes, StandardCharsets.UTF_8);

                        java.util.Map<String, String> params =
                                new java.util.HashMap<>();

                        for (String pair : body.split("&")) {

                            String[] parts = pair.split("=", 2);

                            if (parts.length == 2) {

                                params.put(
                                        java.net.URLDecoder.decode(
                                                parts[0], StandardCharsets.UTF_8),
                                        java.net.URLDecoder.decode(
                                                parts[1], StandardCharsets.UTF_8)
                                );
                            }
                        }

                        // 日付を確認する
                        if (!today.equals(params.get("wellnessDate"))) {

                            throw new IllegalArgumentException();
                        }

                        // チェックボックスの値を確認する
                        String[] keys = {
                                "sunlight", "water", "stretch",
                                "screen", "sleep"
                        };

                        for (String key : keys) {

                            String value = params.get(key);

                            if (!"true".equals(value) &&
                                    !"false".equals(value)) {

                                throw new IllegalArgumentException();
                            }
                        }

                        // データベースに保存する
                        boolean saved = WellnessDAO.saveWellness(
                                userId,
                                today,
                                Boolean.parseBoolean(params.get("sunlight")),
                                Boolean.parseBoolean(params.get("water")),
                                Boolean.parseBoolean(params.get("stretch")),
                                Boolean.parseBoolean(params.get("screen")),
                                Boolean.parseBoolean(params.get("sleep"))
                        );

                        if (saved) {

                            statusCode = 200;
                            response = "{\"status\":\"success\","
                                    + "\"message\":\"ウェルネス記録を保存しました\"}";

                        } else {

                            statusCode = 500;
                            response = "{\"status\":\"error\","
                                    + "\"message\":\"保存に失敗しました\"}";
                        }

                    } catch (IllegalArgumentException e) {

                        statusCode = 400;
                        response = "{\"status\":\"error\","
                                + "\"message\":\"入力内容を確認してください\"}";

                    } catch (Exception e) {

                        e.printStackTrace();

                        statusCode = 500;
                        response = "{\"status\":\"error\","
                                + "\"message\":\"サーバーエラーが発生しました\"}";
                    }
                }

                byte[] bytes = response.getBytes(StandardCharsets.UTF_8);

                exchange.sendResponseHeaders(statusCode, bytes.length);

                try (OutputStream os = exchange.getResponseBody()) {

                    os.write(bytes);
                }
            }
        }



            // 今日の気分を保存するAPI
    // =========================================
// カスタムウェルネス習慣取得API
// GET /api/wellness/habits
// =========================================

    static class CustomWellnessHandler implements HttpHandler {

        @Override
        public void handle(HttpExchange exchange) throws IOException {

            exchange.getResponseHeaders().set(
                    "Content-Type", "application/json; charset=UTF-8");

            exchange.getResponseHeaders().set(
                    "Cache-Control", "no-store");

            int statusCode;
            String response;

            Integer userId =
                    SessionManager.getLoggedInUser(exchange);

            String today = java.time.LocalDate.now(
                    java.time.ZoneId.of("Asia/Tokyo")
            ).toString();

            if (userId == null) {

                statusCode = 401;
                response = "{\"status\":\"error\","
                        + "\"message\":\"ログインしてください\"}";

            } else if (!"/api/wellness/habits".equals(
                    exchange.getRequestURI().getPath())) {

                statusCode = 404;
                response = "{\"status\":\"error\"}";

            } else if (!"GET".equalsIgnoreCase(
                    exchange.getRequestMethod())) {

                statusCode = 405;
                response = "{\"status\":\"error\","
                        + "\"message\":\"GETのみ利用できます\"}";

            } else {

                try {

                    boolean initialized =
                            WellnessDAO.initializeDefaultHabits(userId);

                    if (!initialized) {
                        throw new IllegalStateException();
                    }

                    java.util.List<java.util.Map<String, Object>> habits =
                            WellnessDAO.getHabits(userId, today);

                    if (habits == null) {
                        throw new IllegalStateException();
                    }

                    StringBuilder json = new StringBuilder();

                    json.append("{\"status\":\"success\",");
                    json.append("\"wellnessDate\":\"")
                            .append(today).append("\",");
                    json.append("\"habits\":[");

                    for (int i = 0; i < habits.size(); i++) {

                        java.util.Map<String, Object> habit =
                                habits.get(i);

                        if (i > 0) {
                            json.append(",");
                        }

                        json.append("{");

                        json.append("\"habitId\":")
                                .append(habit.get("habitId"))
                                .append(",");

                        json.append("\"habitName\":\"")
                                .append(escapeHabitJson(
                                        (String) habit.get("habitName")))
                                .append("\",");

                        json.append("\"displayOrder\":")
                                .append(habit.get("displayOrder"))
                                .append(",");

                        json.append("\"completed\":")
                                .append(habit.get("completed"));

                        json.append("}");
                    }

                    json.append("]}");

                    statusCode = 200;
                    response = json.toString();

                } catch (Exception e) {

                    e.printStackTrace();

                    statusCode = 500;
                    response = "{\"status\":\"error\","
                            + "\"message\":\"習慣の取得に失敗しました\"}";
                }
            }

            byte[] bytes =
                    response.getBytes(StandardCharsets.UTF_8);

            exchange.sendResponseHeaders(statusCode, bytes.length);

            try (OutputStream os = exchange.getResponseBody()) {
                os.write(bytes);
            }
        }

        // JSON文字列の特殊文字をエスケープする
        private static String escapeHabitJson(String value) {

            StringBuilder result = new StringBuilder();

            for (char c : value.toCharArray()) {

                if (c == '\\') {
                    result.append("\\\\");
                } else if (c == '"') {
                    result.append("\\\"");
                } else if (c < 32) {
                    result.append(String.format("\\u%04x", (int) c));
                } else {
                    result.append(c);
                }
            }

            return result.toString();
        }
    }

                // =========================================
// カスタムウェルネス習慣操作API
// =========================================

                static class CustomWellnessPostHandler implements HttpHandler {

                    @Override
                    public void handle(HttpExchange exchange) throws IOException {

                        exchange.getResponseHeaders().set(
                                "Content-Type", "application/json; charset=UTF-8");

                        exchange.getResponseHeaders().set(
                                "Cache-Control", "no-store");

                        int statusCode;
                        String response;

                        Integer userId =
                                SessionManager.getLoggedInUser(exchange);

                        String path = exchange.getRequestURI().getPath();

                        String today = java.time.LocalDate.now(
                                java.time.ZoneId.of("Asia/Tokyo")
                        ).toString();

                        if (userId == null) {

                            statusCode = 401;
                            response = "{\"status\":\"error\","
                                    + "\"message\":\"ログインしてください\"}";

                        } else if (!"POST".equalsIgnoreCase(
                                exchange.getRequestMethod())) {

                            statusCode = 405;
                            response = "{\"status\":\"error\","
                                    + "\"message\":\"POSTのみ利用できます\"}";

                        } else if (!"http://localhost:8080".equals(
                                exchange.getRequestHeaders().getFirst("Origin"))) {

                            statusCode = 403;
                            response = "{\"status\":\"error\","
                                    + "\"message\":\"許可されていないリクエストです\"}";

                        } else {

                            try {

                                String contentType = exchange.getRequestHeaders()
                                        .getFirst("Content-Type");

                                if (contentType == null ||
                                        !contentType.toLowerCase(java.util.Locale.ROOT)
                                                .startsWith(
                                                        "application/x-www-form-urlencoded")) {

                                    throw new IllegalArgumentException();
                                }

                                byte[] bodyBytes = exchange.getRequestBody()
                                        .readNBytes(4097);

                                if (bodyBytes.length > 4096) {
                                    throw new IllegalArgumentException();
                                }

                                String body = new String(
                                        bodyBytes, StandardCharsets.UTF_8);

                                java.util.Map<String, String> params =
                                        new java.util.HashMap<>();

                                for (String pair : body.split("&")) {

                                    String[] parts = pair.split("=", 2);

                                    if (parts.length == 2) {

                                        params.put(
                                                java.net.URLDecoder.decode(
                                                        parts[0], StandardCharsets.UTF_8),
                                                java.net.URLDecoder.decode(
                                                        parts[1], StandardCharsets.UTF_8)
                                        );
                                    }
                                }

                                boolean saved;

                                switch (path) {

                                    // 習慣を追加する
                                    case "/api/wellness/habits/add":

                                        saved = WellnessDAO.addHabit(
                                                userId,
                                                getHabitName(params)
                                        );

                                        break;

                                    // 習慣を編集する
                                    case "/api/wellness/habits/update":

                                        saved = WellnessDAO.updateHabit(
                                                userId,
                                                getHabitId(params),
                                                getHabitName(params)
                                        );

                                        break;

                                    // 習慣を削除する
                                    case "/api/wellness/habits/delete":

                                        saved = WellnessDAO.deleteHabit(
                                                userId,
                                                getHabitId(params)
                                        );

                                        break;

                                    // 達成状況を保存する
                                    case "/api/wellness/habits/check":

                                        String completed = params.get("completed");

                                        if (!"true".equals(completed) &&
                                                !"false".equals(completed)) {

                                            throw new IllegalArgumentException();
                                        }

                                        if (!today.equals(params.get("wellnessDate"))) {
                                            throw new IllegalArgumentException();
                                        }

                                        saved = WellnessDAO.saveHabitLog(
                                                userId,
                                                getHabitId(params),
                                                today,
                                                Boolean.parseBoolean(completed)
                                        );

                                        break;

                                    default:
                                        throw new IllegalArgumentException();
                                }

                                if (saved) {

                                    statusCode = 200;
                                    response = "{\"status\":\"success\","
                                            + "\"message\":\"保存しました\"}";

                                } else {

                                    statusCode = 400;
                                    response = "{\"status\":\"error\","
                                            + "\"message\":\"操作に失敗しました\"}";
                                }

                            } catch (IllegalArgumentException e) {

                                statusCode = 400;
                                response = "{\"status\":\"error\","
                                        + "\"message\":\"入力内容を確認してください\"}";

                            } catch (Exception e) {

                                e.printStackTrace();

                                statusCode = 500;
                                response = "{\"status\":\"error\","
                                        + "\"message\":\"サーバーエラーが発生しました\"}";
                            }
                        }

                        byte[] bytes =
                                response.getBytes(StandardCharsets.UTF_8);

                        exchange.sendResponseHeaders(statusCode, bytes.length);

                        try (OutputStream os = exchange.getResponseBody()) {
                            os.write(bytes);
                        }
                    }

                    // 習慣IDの入力チェック
                    private static int getHabitId(
                            java.util.Map<String, String> params) {

                        int habitId = Integer.parseInt(params.get("habitId"));

                        if (habitId <= 0) {
                            throw new IllegalArgumentException();
                        }

                        return habitId;
                    }

                    // 習慣名の入力チェック
                    private static String getHabitName(
                            java.util.Map<String, String> params) {

                        String name = params.get("habitName");

                        if (name == null ||
                                name.trim().isEmpty() ||
                                name.trim().length() > 100) {

                            throw new IllegalArgumentException();
                        }

                        return name.trim();
                    }
                }
                static class MoodHandler implements HttpHandler {
                @Override
                public void handle(HttpExchange exchange) throws IOException {
                    exchange.getResponseHeaders().set(
                            "Content-Type", "application/json; charset=UTF-8");
                    exchange.getResponseHeaders().set(
                            "Cache-Control", "no-store");

                    int statusCode;
                    String response;

                    if ("GET".equalsIgnoreCase(exchange.getRequestMethod())) {

                        Integer userId =
                                SessionManager.getLoggedInUser(exchange);

                        if (userId == null) {
                            statusCode = 401;
                            response = "{\"status\":\"error\",\"message\":\"ログインしてください\"}";
                        } else {
                            String today = java.time.LocalDate.now(
                                    java.time.ZoneId.of("Asia/Tokyo")
                            ).toString();

                            String mood = MoodDAO.getMood(userId, today);

                            statusCode = 200;

                            if (mood == null) {
                                response = "{\"status\":\"success\",\"mood\":null}";
                            } else {
                                response = "{\"status\":\"success\",\"mood\":\"" + mood + "\"}";
                            }
                        }

                    } else
                    if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
                        statusCode = 405;
                        response = "{\"status\":\"error\",\"message\":\"POSTのみ利用できます\"}";

                    } else if (!"http://localhost:8080".equals(
                            exchange.getRequestHeaders().getFirst("Origin"))) {
                        statusCode = 403;
                        response = "{\"status\":\"error\",\"message\":\"許可されていないリクエストです\"}";

                    } else {
                        Integer userId =
                                SessionManager.getLoggedInUser(exchange);

                        if (userId == null) {
                            statusCode = 401;
                            response = "{\"status\":\"error\",\"message\":\"ログインしてください\"}";

                        } else {
                            try {
                                String contentType = exchange.getRequestHeaders()
                                        .getFirst("Content-Type");

                                if (contentType == null ||
                                        !contentType.toLowerCase(java.util.Locale.ROOT)
                                                .startsWith("application/x-www-form-urlencoded")) {
                                    throw new IllegalArgumentException();
                                }

                                byte[] bodyBytes = exchange.getRequestBody()
                                        .readNBytes(1025);

                                if (bodyBytes.length > 1024) {
                                    throw new IllegalArgumentException();
                                }

                                String body = new String(
                                        bodyBytes, StandardCharsets.UTF_8);

                                java.util.Map<String, String> params =
                                        new java.util.HashMap<>();

                                for (String pair : body.split("&")) {
                                    String[] parts = pair.split("=", 2);
                                    if (parts.length == 2) {
                                        params.put(
                                                java.net.URLDecoder.decode(
                                                        parts[0], StandardCharsets.UTF_8),
                                                java.net.URLDecoder.decode(
                                                        parts[1], StandardCharsets.UTF_8)
                                        );
                                    }
                                }

                                String mood = params.get("mood");
                                String moodDate = params.get("moodDate");

                                if (mood == null ||
                                        !java.util.Set.of(
                                                "great", "good", "normal", "sad", "tired"
                                        ).contains(mood)) {
                                    throw new IllegalArgumentException();
                                }

                                java.time.LocalDate date =
                                        java.time.LocalDate.parse(moodDate);

                                if (!date.equals(java.time.LocalDate.now(
                                        java.time.ZoneId.of("Asia/Tokyo")))) {
                                    throw new IllegalArgumentException();
                                }

                                boolean saved = MoodDAO.saveMood(
                                        userId, date.toString(), mood);

                                if (saved) {
                                    statusCode = 200;
                                    response = "{\"status\":\"success\",\"message\":\"今日の気分を保存しました ♡\"}";
                                } else {
                                    statusCode = 500;
                                    response = "{\"status\":\"error\",\"message\":\"保存に失敗しました\"}";
                                }

                            } catch (IllegalArgumentException e) {
                                statusCode = 400;
                                response = "{\"status\":\"error\",\"message\":\"入力内容を確認してください\"}";

                            } catch (Exception e) {
                                e.printStackTrace();
                                statusCode = 500;
                                response = "{\"status\":\"error\",\"message\":\"サーバーエラーが発生しました\"}";
                            }
                        }
                    }

                    byte[] bytes = response.getBytes(StandardCharsets.UTF_8);
                    exchange.sendResponseHeaders(statusCode, bytes.length);

                    try (OutputStream os = exchange.getResponseBody()) {
                        os.write(bytes);
                    }
                }
            }

    }









