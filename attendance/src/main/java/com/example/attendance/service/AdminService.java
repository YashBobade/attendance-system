package com.example.attendance.service;

import com.example.attendance.dto.LoginRequest;
import com.example.attendance.entity.Admin;
import com.example.attendance.repository.AdminRepository;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class AdminService {
    private final AdminRepository adminRepo;

    public AdminService(AdminRepository adminRepo) {
        this.adminRepo = adminRepo;
    }

    public boolean login(LoginRequest req) {
        Optional<Admin> admin = adminRepo.findByUsername(req.getUsername());
        return admin.isPresent() && admin.get().getPassword().equals(req.getPassword());
    }
}