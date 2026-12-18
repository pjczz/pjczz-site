package com.pjczz.site.module.auth;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class AuthService {

    @Value("${app.auth.username:pjczz}")
    private String adminUsername;

    @Value("${app.auth.password:change-me-in-local-yml}")
    private String adminPassword;

    private record Session(String username, Instant expiresAt) {}

    private final Map<String, Session> sessions = new ConcurrentHashMap<>();

    public String login(String username, String password) {
        if (username == null || password == null
                || !adminUsername.equals(username.trim())
                || !adminPassword.equals(password)) {
            throw new IllegalArgumentException("账号或密码错误");
        }
        String token = UUID.randomUUID().toString().replace("-", "") + UUID.randomUUID().toString().replace("-", "");
        sessions.put(token, new Session(adminUsername, Instant.now().plus(7, ChronoUnit.DAYS)));
        return token;
    }

    public Optional<String> verify(String token) {
        if (token == null || token.isBlank()) {
            return Optional.empty();
        }
        Session session = sessions.get(token);
        if (session == null) {
            return Optional.empty();
        }
        if (session.expiresAt().isBefore(Instant.now())) {
            sessions.remove(token);
            return Optional.empty();
        }
        return Optional.of(session.username());
    }

    public void logout(String token) {
        if (token != null) {
            sessions.remove(token);
        }
    }
}
