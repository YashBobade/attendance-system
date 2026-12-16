package com.example.attendance.config;

import com.example.attendance.entity.Admin;
import com.example.attendance.repository.AdminRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer {
    @Bean
    CommandLineRunner initAdmin(AdminRepository adminRepo) {
        return args -> {
            if (adminRepo.findByUsername("admin").isEmpty()) {
                Admin admin = new Admin();
                admin.setUsername("admin");
                admin.setPassword("admin123");
                adminRepo.save(admin);
                System.out.println("✅ Default admin created: admin / admin123");
            }
        };
    }
}