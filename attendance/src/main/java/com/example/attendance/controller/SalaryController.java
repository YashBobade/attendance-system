package com.example.attendance.controller;

import com.example.attendance.dto.SalaryResponse;
import com.example.attendance.service.SalaryService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/salary")
public class SalaryController {
    private final SalaryService service;

    public SalaryController(SalaryService service) {
        this.service = service;
    }

    @GetMapping("/{employeeId}")
    public SalaryResponse calculate(@PathVariable Long employeeId,
                                    @RequestParam int year,
                                    @RequestParam int month) {
        return service.calculate(employeeId, year, month);
    }
}