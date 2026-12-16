package com.example.attendance.service;

import com.example.attendance.dto.SalaryResponse;
import com.example.attendance.entity.Attendance;
import com.example.attendance.entity.Employee;
import com.example.attendance.repository.AttendanceRepository;
import com.example.attendance.repository.EmployeeRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class SalaryService {
    private final EmployeeRepository employeeRepo;
    private final AttendanceRepository attendanceRepo;

    public SalaryService(EmployeeRepository employeeRepo, AttendanceRepository attendanceRepo) {
        this.employeeRepo = employeeRepo;
        this.attendanceRepo = attendanceRepo;
    }

    public SalaryResponse calculate(Long employeeId, int year, int month) {
        Employee emp = employeeRepo.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        YearMonth ym = YearMonth.of(year, month);
        int totalDays = ym.lengthOfMonth();

        // Count Sundays
        int sundays = 0;
        for (int d = 1; d <= totalDays; d++) {
            if (LocalDate.of(year, month, d).getDayOfWeek() == DayOfWeek.SUNDAY) {
                sundays++;
            }
        }
        int workingDays = totalDays - sundays;

        BigDecimal monthlySalary = emp.getMonthlySalary();
        BigDecimal dailySalary = monthlySalary
                .divide(BigDecimal.valueOf(workingDays), 2, RoundingMode.HALF_UP);

        // Fetch attendance records for the month
        LocalDate start = ym.atDay(1);
        LocalDate end = ym.atEndOfMonth();
        List<Attendance> records = attendanceRepo
                .findByEmployeeIdAndAttendDateBetween(employeeId, start, end);

        Map<LocalDate, Attendance> byDate = records.stream()
                .collect(Collectors.toMap(Attendance::getAttendDate, Function.identity()));

        int present = 0, late = 0, halfDay = 0, absent = 0;

        // Walk each day of month
        LocalDate today = LocalDate.now();
        for (int d = 1; d <= totalDays; d++) {
            LocalDate date = LocalDate.of(year, month, d);

            // Sundays → not counted as absent
            if (date.getDayOfWeek() == DayOfWeek.SUNDAY) continue;

            // Future dates (only count when calculating current month) → not absent yet
            if (date.isAfter(today)) continue;

            // Date before employee joined → skip
            if (emp.getJoinDate() != null && date.isBefore(emp.getJoinDate())) continue;

            Attendance a = byDate.get(date);
            if (a == null) {
                absent++;
            } else {
                switch (a.getStatus()) {
                    case PRESENT -> present++;
                    case LATE -> late++;
                    case HALF_DAY -> halfDay++;
                    case ABSENT -> absent++;
                    default -> { }
                }
            }
        }

        // ----- Deduction rules -----
        // 1. First absent is grace → no deduction
        int absentDeductions = Math.max(0, absent - 1);

        // 2. Half days → full count deducted (half amount each)
        int halfDayDeductions = halfDay;

        // 3. First 3 late marks ignored; every 3 after that = half day
        int lateDeductionChunks = 0;
        if (late > 3) {
            lateDeductionChunks = (late - 3) / 3;
        }

        BigDecimal deductAbsent = dailySalary.multiply(BigDecimal.valueOf(absentDeductions));
        BigDecimal deductHalf = dailySalary
                .divide(BigDecimal.valueOf(2), 2, RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(halfDayDeductions));
        BigDecimal deductLate = dailySalary
                .divide(BigDecimal.valueOf(2), 2, RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(lateDeductionChunks));

        BigDecimal totalDeducted = deductAbsent.add(deductHalf).add(deductLate);
        BigDecimal finalSalary = monthlySalary.subtract(totalDeducted);
        if (finalSalary.compareTo(BigDecimal.ZERO) < 0) finalSalary = BigDecimal.ZERO;

        // Build response
        SalaryResponse r = new SalaryResponse();
        r.setEmployeeId(emp.getId());
        r.setEmployeeName(emp.getName());
        r.setEmployeeCode(emp.getEmployeeCode());
        r.setMonth(String.format("%04d-%02d", year, month));
        r.setMonthlySalary(monthlySalary);
        r.setTotalDaysInMonth(totalDays);
        r.setSundays(sundays);
        r.setWorkingDays(workingDays);
        r.setDailySalary(dailySalary);
        r.setPresentDays(present);
        r.setLateDays(late);
        r.setHalfDays(halfDay);
        r.setAbsentDays(absent);
        r.setAbsentDeductions(absentDeductions);
        r.setHalfDayDeductions(halfDayDeductions);
        r.setLateDeductionChunks(lateDeductionChunks);
        r.setDeductedAmount(totalDeducted);
        r.setFinalSalary(finalSalary);
        return r;
    }
}