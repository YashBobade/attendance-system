package com.example.attendance.dto;

import java.time.LocalDate;

public class CalendarDay {
    private LocalDate date;
    private String status;         // PRESENT, LATE, HALF_DAY, ABSENT, HOLIDAY, FUTURE
    private String checkInTime;

    public CalendarDay() {}
    public CalendarDay(LocalDate date, String status, String checkInTime) {
        this.date = date;
        this.status = status;
        this.checkInTime = checkInTime;
    }

    public LocalDate getDate() { return date; }
    public void setDate(LocalDate date) { this.date = date; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getCheckInTime() { return checkInTime; }
    public void setCheckInTime(String checkInTime) { this.checkInTime = checkInTime; }
}