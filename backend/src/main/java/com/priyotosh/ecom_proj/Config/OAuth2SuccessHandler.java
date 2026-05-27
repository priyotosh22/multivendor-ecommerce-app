package com.priyotosh.ecom_proj.Config;

import com.priyotosh.ecom_proj.Entity.Users;
import com.priyotosh.ecom_proj.Repo.UserRepo;
import com.priyotosh.ecom_proj.Service.JwtService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Component
public class OAuth2SuccessHandler implements AuthenticationSuccessHandler {

    private final UserRepo userRepo;
    private final JwtService jwtService;

    public OAuth2SuccessHandler(UserRepo userRepo, JwtService jwtService) {
        this.userRepo = userRepo;
        this.jwtService = jwtService;
    }

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication
    ) throws IOException {

        OAuth2User oauthUser = (OAuth2User) authentication.getPrincipal();

        String email = oauthUser.getAttribute("email");
        String name = oauthUser.getAttribute("name");

        Users user = userRepo.findByEmail(email).orElse(null);

        boolean accountExists = true;

        if (user == null) {
            accountExists = false;

            user = new Users();
            user.setName(name);
            user.setEmail(email);
            user.setPassword(null);
            user.setRole("CUSTOMER");
            user.setStatus("ACTIVE");

            user = userRepo.save(user);
        }

        String token = jwtService.generateToken(user.getEmail(), user.getRole());

        String encodedToken = URLEncoder.encode(token, StandardCharsets.UTF_8);

        response.sendRedirect(
                "http://localhost:5173/oauth-success?token="
                        + encodedToken
                        + "&role="
                        + user.getRole()
                        + "&status="
                        + user.getStatus()
                        + "&accountExists="
                        + accountExists
        );
    }
}