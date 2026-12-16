package com.example.attendance.dto;

public class AttendanceRequest {
    private String employeeCode;
    private String mode;       // "FACE" or "ID"
    private Boolean confirmHalfDay;   // optional, used when half day needs confirmation

    public String getEmployeeCode() { return employeeCode; }
    public void setEmployeeCode(String employeeCode) { this.employeeCode = employeeCode; }
    public String getMode() { return mode; }
    public void setMode(String mode) { this.mode = mode; }
    public Boolean getConfirmHalfDay() { return confirmHalfDay; }
    public void setConfirmHalfDay(Boolean confirmHalfDay) { this.confirmHalfDay = confirmHalfDay; }
}