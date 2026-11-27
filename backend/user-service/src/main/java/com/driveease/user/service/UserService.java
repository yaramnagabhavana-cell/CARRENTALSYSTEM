package com.driveease.user.service;

import com.driveease.user.dto.UpdateProfileRequest;
import com.driveease.user.dto.UserDto;
import com.driveease.user.entity.User;
import com.driveease.user.exception.ApiException;
import com.driveease.user.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public UserDto getProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(404, "User not found."));
        return UserDto.fromEntity(user);
    }

    @Transactional
    public UserDto updateProfile(Long userId, UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(404, "User not found."));

        user.setFullName(request.getFullName().trim());
        user.setPhone(request.getPhone().trim());
        user.setAddress(request.getAddress().trim());

        if (request.getNewPassword() != null && !request.getNewPassword().isBlank()) {
            if (request.getNewPassword().length() < 6) {
                throw new ApiException(400, "New password must be at least 6 characters.");
            }
            if (request.getCurrentPassword() == null ||
                    !passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
                throw new ApiException(400, "Current password is incorrect.");
            }
            user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        }

        return UserDto.fromEntity(userRepository.save(user));
    }

    public List<UserDto> getAllCustomers() {
        return userRepository.findByRoleOrderByCreatedAtDesc(User.Role.CUSTOMER)
                .stream()
                .map(UserDto::fromEntity)
                .toList();
    }

    public List<UserDto> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(UserDto::fromEntity)
                .toList();
    }

    public UserDto getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ApiException(404, "User not found."));
        return UserDto.fromEntity(user);
    }

    @Transactional
    public UserDto updateAccountStatus(Long id, String status) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ApiException(404, "User not found."));

        if (user.getRole() == User.Role.ADMIN) {
            throw new ApiException(400, "Admin accounts cannot be deactivated here.");
        }

        User.AccountStatus newStatus;
        try {
            newStatus = User.AccountStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ApiException(400, "Invalid account status.");
        }

        user.setAccountStatus(newStatus);
        return UserDto.fromEntity(userRepository.save(user));
    }

    public long getCustomerCount() {
        return userRepository.countByRole(User.Role.CUSTOMER);
    }

    public List<Long> getAdminIds() {
        return userRepository.findByRoleOrderByCreatedAtDesc(User.Role.ADMIN)
                .stream()
                .map(User::getUserId)
                .toList();
    }
}
