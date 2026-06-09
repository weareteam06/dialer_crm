package com.contactcenter.crm.service;

import com.contactcenter.crm.dto.UserDtos.*;
import com.contactcenter.crm.entity.User;
import com.contactcenter.crm.exception.BadRequestException;
import com.contactcenter.crm.exception.NotFoundException;
import com.contactcenter.crm.repository.RefreshTokenRepository;
import com.contactcenter.crm.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;

    public List<UserResponse> findAll() {
        return userRepository.findAll().stream().map(this::toResponse).toList();
    }

    @Transactional
    public UserResponse create(UserRequest request) {
        if (userRepository.existsByUsername(request.username()) || userRepository.existsByEmail(request.email())) {
            throw new BadRequestException("Username or email already exists");
        }
        var user = new User();
        user.setUsername(request.username());
        user.setEmail(request.email());
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setRole(request.role());
        user.setActive(request.active());
        return toResponse(userRepository.save(user));
    }

    @Transactional
    public UserResponse update(Long id, UserUpdateRequest request) {
        var user = get(id);
        user.setEmail(request.email());
        user.setRole(request.role());
        user.setActive(request.active());
        return toResponse(user);
    }

    @Transactional
    public void resetPassword(Long id, ResetPasswordRequest request) {
        var user = get(id);
        user.setPassword(passwordEncoder.encode(request.password()));
        refreshTokenRepository.deleteByUser(user);
    }

    @Transactional
    public void delete(Long id) {
        var user = get(id);
        user.setDeleted(true);
        user.setActive(false);
        refreshTokenRepository.deleteByUser(user);
    }

    public User get(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new NotFoundException("User not found"));
    }

    private UserResponse toResponse(User user) {
        return new UserResponse(user.getId(), user.getUsername(), user.getEmail(), user.getRole(), user.isActive());
    }
}
