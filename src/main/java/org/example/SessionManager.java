
package org.example;

import com.sun.net.httpserver.HttpExchange;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public class SessionManager {

    private static final SecureRandom RANDOM = new SecureRandom();

    private static final long SESSION_SECONDS = 60 * 60 * 2;

    private record Session(int userId, Instant expiresAt) {}

    private static final Map<String, Session> sessions =
            new ConcurrentHashMap<>();

    // Login 成功後、セッションを作成
    public static String createSession(int userId) {

        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);

        String token = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);

        sessions.put(
                token,
                new Session(
                        userId,
                        Instant.now().plusSeconds(SESSION_SECONDS)
                )
        );

        return token;
    }

    // Cookie からログインユーザーを確認
    public static Integer getLoggedInUser(HttpExchange exchange) {

        String cookieHeader = exchange.getRequestHeaders()
                .getFirst("Cookie");

        if (cookieHeader == null) {
            return null;
        }

        for (String cookie : cookieHeader.split(";")) {

            String[] parts = cookie.trim().split("=", 2);

            if (parts.length != 2 ||
                    !parts[0].equals("sleepify_session")) {
                continue;
            }

            Session session = sessions.get(parts[1]);

            if (session == null) {
                return null;
            }

            if (Instant.now().isAfter(session.expiresAt())) {
                sessions.remove(parts[1]);
                return null;
            }

            return session.userId();
        }

        return null;
    }

    // Login 時に Cookie を設定
    public static void setSessionCookie(
            HttpExchange exchange,
            String token
    ) {

        exchange.getResponseHeaders().add(
                "Set-Cookie",
                "sleepify_session=" + token
                        + "; HttpOnly"
                        + "; SameSite=Lax"
                        + "; Path=/"
                        + "; Max-Age=" + SESSION_SECONDS
        );
    }

    // ログアウト時にセッションを削除
    public static void logout(HttpExchange exchange) {

        String cookieHeader = exchange.getRequestHeaders()
                .getFirst("Cookie");

        if (cookieHeader != null) {
            for (String cookie : cookieHeader.split(";")) {

                String[] parts = cookie.trim().split("=", 2);

                if (parts.length == 2 &&
                        parts[0].equals("sleepify_session")) {

                    sessions.remove(parts[1]);
                    break;
                }
            }
        }

        // ブラウザのCookieも削除
        exchange.getResponseHeaders().add(
                "Set-Cookie",
                "sleepify_session=; HttpOnly; SameSite=Lax; "
                        + "Path=/; Max-Age=0"
        );
    }

}
