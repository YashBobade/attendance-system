package com.example.attendance.dto;

import com.example.attendance.entity.Attendance;
import java.time.LocalDate;
import java.time.LocalTime;

public class AttendanceResponse {
    private boolean success;
    private String message;
    private Long employeeId;
    private String employeeName;
    private Long attendanceId;
    private LocalDate date;
    private LocalTime checkInTime;
    private Attendance.Status status;
    private boolean requiresConfirmation;   // true → frontend must show modal

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public Long getEmployeeId() { return employeeId; }
    public void setEmployeeId(Long employeeId) { this.employeeId = employeeId; }
    public String getEmployeeName() { return employeeName; }
    public void setEmployeeName(String employeeName) { this.employeeName = employeeName; }
    public Long getAttendanceId() { return attendanceId; }
    public void setAttendanceId(Long attendanceId) { this.attendanceId = attendanceId; }
    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
    public LocalTime getCheckInTime() { return checkInTime; }
    public void setCheckInTime(LocalTime checkInTime) { this.checkInTime = checkInTime; }
    public Attendance.Status getStatus() { return status; }
    public void setStatus(Attendance.Status status) { this.status = status; }
    public boolean isRequiresConfirmation() { return requiresConfirmation; }
    public void setRequiresConfirmation(boolean requiresConfirmation) { this.requiresConfirmation = requiresConfirmation; }
}