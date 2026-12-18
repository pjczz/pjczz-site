package com.pjczz.site.module.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.pjczz.site.common.ApiResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
public class AuthInterceptor implements HandlerInterceptor {

    private final AuthService authService;
    private final ObjectMapper objectMapper;

    public AuthInterceptor(AuthService authService, ObjectMapper objectMapper) {
        this.authService = authService;
        this.objectMapper = objectMapper;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        String method = request.getMethod();
        String path = request.getRequestURI();

        // OPTIONS preflight and all GET requests are public (blog reading, bookmarks viewing, site overview)
        if (HttpMethod.OPTIONS.matches(method) || HttpMethod.GET.matches(method)) {
            return true;
        }

        // Public POST endpoints: auth login/logout and bookmark click counter
        if (path.startsWith("/api/auth/") || path.matches("^/api/bookmarks/\\d+/visit$")) {
            return true;
        }

        // All other write operations (create/edit/delete bookmarks or posts) require admin auth
        String token = AuthController.extractToken(request.getHeader("Authorization"));
        if (authService.verify(token).isPresent()) {
            return true;
        }

        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setCharacterEncoding("UTF-8");
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.getWriter().write(objectMapper.writeValueAsString(ApiResponse.error("请先登录管理员账号后再进行管理操作")));
        return false;
    }
}
