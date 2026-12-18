package com.pjczz.site.module.auth;

import com.pjczz.site.common.ApiResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    public record LoginRequest(
            @NotBlank(message = "请输入用户名") String username,
            @NotBlank(message = "请输入密码") String password
    ) {}

    @PostMapping("/login")
    public ApiResponse<Map<String, Object>> login(@Valid @RequestBody LoginRequest req) {
        String token = authService.login(req.username(), req.password());
        return ApiResponse.ok(Map.of(
                "token", token,
                "username", req.username().trim(),
                "role", "ADMIN"
        ), "登录成功");
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        authService.logout(extractToken(authHeader));
        return ApiResponse.ok(null, "已退出登录");
    }

    @GetMapping("/me")
    public ApiResponse<Map<String, Object>> me(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        Optional<String> user = authService.verify(extractToken(authHeader));
        if (user.isEmpty()) {
            return ApiResponse.ok(Map.of("authenticated", false));
        }
        return ApiResponse.ok(Map.of(
                "authenticated", true,
                "username", user.get(),
                "role", "ADMIN"
        ));
    }

    public static String extractToken(String authHeader) {
        if (authHeader == null) return null;
        if (authHeader.startsWith("Bearer ")) {
            return authHeader.substring(7).trim();
        }
        return authHeader.trim();
    }
}
