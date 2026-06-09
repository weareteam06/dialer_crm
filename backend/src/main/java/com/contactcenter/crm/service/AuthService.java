package com.contactcenter.crm.service;

import com.contactcenter.crm.dto.AuthDtos.AuthResponse;
import com.contactcenter.crm.dto.AuthDtos.LoginRequest;
import com.contactcenter.crm.dto.AuthDtos.RefreshRequest;
import com.contactcenter.crm.dto.AuthDtos.UserSummary;
import com.contactcenter.crm.entity.RefreshToken;
import com.contactcenter.crm.entity.User;
import com.contactcenter.crm.exception.BadRequestException;
import com.contactcenter.crm.repository.RefreshTokenRepository;
import com.contactcenter.crm.repository.UserRepository;
import com.contactcenter.crm.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;

    @Value("${app.jwt.refresh-token-days}")
    private long refreshTokenDays;

    @Transactional
    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(request.username(), request.password()));
        var user = userRepository.findByUsername(request.username()).orElseThrow();
        return response(user, createRefreshToken(user));
    }

    @Transactional
    public AuthResponse refresh(RefreshRequest request) {
        var token = refreshTokenRepository.findByTokenAndRevokedFalse(request.refreshToken())
                .orElseThrow(() -> new BadRequestException("Invalid refresh token"));
        if (token.getExpiresAt().isBefore(Instant.now())) {
            token.setRevoked(true);
            throw new BadRequestException("Refresh token expired");
        }
        return response(token.getUser(), token.getToken());
    }

    @Transactional
    public void logout(RefreshRequest request) {
        refreshTokenRepository.findByTokenAndRevokedFalse(request.refreshToken()).ifPresent(token -> token.setRevoked(true));
    }

    private String createRefreshToken(User user) {
        var refreshToken = new RefreshToken();
        refreshToken.setToken(UUID.randomUUID().toString());
        refreshToken.setUser(user);
        refreshToken.setExpiresAt(Instant.now().plusSeconds(refreshTokenDays * 24 * 60 * 60));
        return refreshTokenRepository.save(refreshToken).getToken();
    }

    private AuthResponse response(User user, String refreshToken) {
        return new AuthResponse(jwtService.generateAccessToken(user), refreshToken,
                new UserSummary(user.getId(), user.getUsername(), user.getEmail(), user.getRole()));
    }
}
