package com.example.attendance.controller;

import com.example.attendance.dto.AttendanceRequest;
import com.example.attendance.dto.AttendanceResponse;
import com.example.attendance.dto.CalendarDay;
import com.example.attendance.entity.Attendance;
import com.example.attendance.service.AttendanceService;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {
    private final AttendanceService service;

    public AttendanceController(AttendanceService service) {
        this.service = service;
    }

    @PostMapping("/mark")
    public AttendanceResponse mark(@RequestBody AttendanceRequest req) {
        return service.markAttendance(req);
    }

    @GetMapping("/date")
    public List<Attendance> getByDate(@RequestParam String date) {
        return service.getByDate(LocalDate.parse(date));
    }

    @GetMapping("/employee/{employeeId}")
    public List<Attendance> getByEmployee(@PathVariable Long employeeId) {
        return service.getByEmployee(employeeId);
    }

    @GetMapping("/calendar/{employeeId}")
    public List<CalendarDay> getCalendar(@PathVariable Long employeeId,
                                         @RequestParam int year,
                                         @RequestParam int month) {
        return service.getCalendar(employeeId, year, month);
    }
}