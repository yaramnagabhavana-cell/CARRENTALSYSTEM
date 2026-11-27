package com.driveease.user.config;

import com.driveease.user.entity.User;
import com.driveease.user.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (!userRepository.existsByEmailIgnoreCase("admin@driveease.com")) {
            User admin = new User();
            admin.setFullName("DriveEase Fleet Administrator");
            admin.setEmail("admin@driveease.com");
            admin.setPhone("+91 9876543210");
            admin.setPassword(passwordEncoder.encode("Admin@123"));
            admin.setAddress("DriveEase Headquarters, Fleet Operations Center");
            admin.setRole(User.Role.ADMIN);
            admin.setAccountStatus(User.AccountStatus.ACTIVE);
            userRepository.save(admin);
        }
    }
}
