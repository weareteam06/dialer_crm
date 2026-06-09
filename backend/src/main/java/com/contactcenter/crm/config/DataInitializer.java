package com.contactcenter.crm.config;

import com.contactcenter.crm.entity.Role;
import com.contactcenter.crm.entity.User;
import com.contactcenter.crm.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@RequiredArgsConstructor
public class DataInitializer {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    CommandLineRunner seedAdmin(@Value("${ADMIN_USERNAME:admin}") String username,
                                @Value("${ADMIN_EMAIL:admin@example.com}") String email,
                                @Value("${ADMIN_PASSWORD:Admin@12345}") String password) {
        return args -> {
            if (userRepository.count() == 0) {
                var admin = new User();
                admin.setUsername(username);
                admin.setEmail(email);
                admin.setPassword(passwordEncoder.encode(password));
                admin.setRole(Role.ADMIN);
                admin.setActive(true);
                userRepository.save(admin);
            }
        };
    }
}
