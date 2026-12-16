package com.example.attendance.service;

import com.example.attendance.dto.AttendanceRequest;
import com.example.attendance.dto.AttendanceResponse;
import com.example.attendance.dto.CalendarDay;
import com.example.attendance.entity.Attendance;
import com.example.attendance.entity.Employee;
import com.example.attendance.repository.AttendanceRepository;
import com.example.attendance.repository.EmployeeRepository;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.YearMonth;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class AttendanceService {
    private final AttendanceRepository attendanceRepo;
    private final EmployeeRepository employeeRepo;

    // Office time rules
    private static final LocalTime PRESENT_CUTOFF = LocalTime.of(10, 16);
    private static final LocalTime HALF_DAY_CUTOFF = LocalTime.of(12, 0);
    private static final LocalTime CONFIRM_WINDOW_END = LocalTime.of(14, 0);

    public AttendanceService(AttendanceRepository attendanceRepo, EmployeeRepository employeeRepo) {
        this.attendanceRepo = attendanceRepo;
        this.employeeRepo = employeeRepo;
    }

    public AttendanceResponse markAttendance(AttendanceRequest req) {
        AttendanceResponse resp = new AttendanceResponse();
        LocalDate today = LocalDate.now();
        LocalTime now = LocalTime.now();

        // Sunday check
        if (today.getDayOfWeek() == DayOfWeek.SUNDAY) {
            resp.setSuccess(false);
            resp.setMessage("Today is Sunday. No attendance required.");
            return resp;
        }

        // Find employee
        Employee emp = employeeRepo.findByEmployeeCode(req.getEmployeeCode())
                .orElse(null);
        if (emp == null || Boolean.FALSE.equals(emp.getActive())) {
            resp.setSuccess(false);
            resp.setMessage("Invalid employee code");
            return resp;
        }

        // Determine status by time
        Attendance.Status status;
        if (now.isBefore(PRESENT_CUTOFF)) {
            status = Attendance.Status.PRESENT;
        } else if (now.isBefore(HALF_DAY_CUTOFF)) {
            status = Attendance.Status.LATE;
        } else {
            status = Attendance.Status.HALF_DAY;
        }

        // Check existing attendance for today
        Optional<Attendance> existingOpt = attendanceRepo
                .findByEmployeeIdAndAttendDate(emp.getId(), today);

        if (existingOpt.isPresent()) {
            Attendance existing = existingOpt.get();

            // Already marked — do not add again
            if (existing.getStatus() == Attendance.Status.PRESENT
                    || existing.getStatus() == Attendance.Status.LATE) {
                resp.setSuccess(false);
                resp.setMessage("Attendance already marked today as " + existing.getStatus());
                resp.setStatus(existing.getStatus());
                return resp;
            }

            // Existing HALF_DAY, and new attempt before 2 PM → ask confirmation
            if (existing.getStatus() == Attendance.Status.HALF_DAY) {
                if (now.isBefore(CONFIRM_WINDOW_END) && !Boolean.TRUE.equals(req.getConfirmHalfDay())) {
                    resp.setSuccess(false);
                    resp.setRequiresConfirmation(true);
                    resp.setMessage("Are you sure you want to take half day?");
                    return resp;
                }
                // Confirmed or after 2PM → just return current status
                resp.setSuccess(true);
                resp.setMessage("Attendance recorded as HALF_DAY");
                resp.setStatus(existing.getStatus());
                resp.setCheckInTime(existing.getCheckInTime());
                resp.setAttendanceId(existing.getId());
                resp.setEmployeeId(emp.getId());
                resp.setEmployeeName(emp.getName());
                resp.setDate(today);
                return resp;
            }
        }

        // Save new attendance
        Attendance att = new Attendance();
        att.setEmployeeId(emp.getId());
        att.setAttendDate(today);
        att.setCheckInTime(now);
        att.setStatus(status);
        att = attendanceRepo.save(att);

        resp.setSuccess(true);
        resp.setMessage("Attendance marked as " + status);
        resp.setStatus(status);
        resp.setCheckInTime(now);
        resp.setAttendanceId(att.getId());
        resp.setEmployeeId(emp.getId());
        resp.setEmployeeName(emp.getName());
        resp.setDate(today);
        return resp;
    }

    public List<Attendance> getByDate(LocalDate date) {
        return attendanceRepo.findByAttendDate(date);
    }

    public List<Attendance> getByEmployee(Long employeeId) {
        return attendanceRepo.findByEmployeeId(employeeId);
    }

    // Build a calendar view (all days of a month for an employee)
    public List<CalendarDay> getCalendar(Long employeeId, int year, int month) {
        YearMonth ym = YearMonth.of(year, month);
        int days = ym.lengthOfMonth();
        LocalDate today = LocalDate.now();

        List<CalendarDay> calendar = new ArrayList<>();

        for (int d = 1; d <= days; d++) {
            LocalDate date = LocalDate.of(year, month, d);
            CalendarDay cd = new CalendarDay();
            cd.setDate(date);

            // Sundays are holidays (future or past)
            if (date.getDayOfWeek() == DayOfWeek.SUNDAY) {
                cd.setStatus("HOLIDAY");
                calendar.add(cd);
                continue;
            }

            // Future dates
            if (date.isAfter(today)) {
                cd.setStatus("FUTURE");
                calendar.add(cd);
                continue;
            }

            Optional<Attendance> attOpt = attendanceRepo
                    .findByEmployeeIdAndAttendDate(employeeId, date);

            if (attOpt.isPresent()) {
                cd.setStatus(attOpt.get().getStatus().name());
                if (attOpt.get().getCheckInTime() != null) {
                    cd.setCheckInTime(attOpt.get().getCheckInTime().toString());
                }
            } else {
                cd.setStatus("ABSENT");
            }
            calendar.add(cd);
        }
        return calendar;
    }
}