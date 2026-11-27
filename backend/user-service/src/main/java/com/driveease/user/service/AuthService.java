package com.driveease.user.service;

import com.driveease.user.dto.AuthResponse;
import com.driveease.user.dto.LoginRequest;
import com.driveease.user.dto.RegisterRequest;
import com.driveease.user.dto.UserDto;
import com.driveease.user.entity.User;
import com.driveease.user.exception.ApiException;
import com.driveease.user.repository.UserRepository;
import com.driveease.user.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final NotificationService notificationService;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil,
                       NotificationService notificationService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.notificationService = notificationService;
    }

    @Transactional
    public UserDto register(RegisterRequest request) {
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new ApiException(400, "Password and confirm password do not match.");
        }
        if (userRepository.existsByEmailIgnoreCase(request.getEmail().trim())) {
            throw new ApiException(409, "This email is already registered.");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(request.getEmail().trim().toLowerCase());
        user.setPhone(request.getPhone().trim());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setAddress(request.getAddress().trim());
        user.setRole(User.Role.CUSTOMER);
        user.setAccountStatus(User.AccountStatus.ACTIVE);

        User saved = userRepository.save(user);

        notificationService.createNotification(
                saved.getUserId(),
                "Welcome to DriveEase",
                "Your DriveEase account has been created successfully. Explore our fleet and book your next journey.",
                "ACCOUNT"
        );

        return UserDto.fromEntity(saved);
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmailIgnoreCase(request.getEmail().trim())
                .orElseThrow(() -> new ApiException(401, "Invalid email or password."));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new ApiException(401, "Invalid email or password.");
        }

        if (user.getAccountStatus() != User.AccountStatus.ACTIVE) {
            throw new ApiException(403, "Your account is currently deactivated. Please contact DriveEase support.");
        }

        String token = jwtUtil.generateToken(user);
        return new AuthResponse(token, UserDto.fromEntity(user));
    }
}
