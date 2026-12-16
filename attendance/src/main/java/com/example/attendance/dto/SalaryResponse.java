package com.example.attendance.dto;

import java.math.BigDecimal;

public class SalaryResponse {
    private Long employeeId;
    private String employeeName;
    private String employeeCode;
    private String month;        // e.g. "2025-01"
    private BigDecimal monthlySalary;
    private int totalDaysInMonth;
    private int sundays;
    private int workingDays;
    private BigDecimal dailySalary;

    private int presentDays;
    private int lateDays;
    private int halfDays;
    private int absentDays;

    private int absentDeductions;      // count of days deducted (after 1 grace)
    private int halfDayDeductions;     // count of half days deducted
    private int lateDeductionChunks;   // (late - 3) / 3

    private BigDecimal deductedAmount;
    private BigDecimal finalSalary;

    // getters & setters
    public Long getEmployeeId() { return employeeId; }
    public void setEmployeeId(Long employeeId) { this.employeeId = employeeId; }
    public String getEmployeeName() { return employeeName; }
    public void setEmployeeName(String employeeName) { this.employeeName = employeeName; }
    public String getEmployeeCode() { return employeeCode; }
    public void setEmployeeCode(String employeeCode) { this.employeeCode = employeeCode; }
    public String getMonth() { return month; }
    public void setMonth(String month) { this.month = month; }
    public BigDecimal getMonthlySalary() { return monthlySalary; }
    public void setMonthlySalary(BigDecimal monthlySalary) { this.monthlySalary = monthlySalary; }
    public int getTotalDaysInMonth() { return totalDaysInMonth; }
    public void setTotalDaysInMonth(int totalDaysInMonth) { this.totalDaysInMonth = totalDaysInMonth; }
    public int getSundays() { return sundays; }
    public void setSundays(int sundays) { this.sundays = sundays; }
    public int getWorkingDays() { return workingDays; }
    public void setWorkingDays(int workingDays) { this.workingDays = workingDays; }
    public BigDecimal getDailySalary() { return dailySalary; }
    public void setDailySalary(BigDecimal dailySalary) { this.dailySalary = dailySalary; }
    public int getPresentDays() { return presentDays; }
    public void setPresentDays(int presentDays) { this.presentDays = presentDays; }
    public int getLateDays() { return lateDays; }
    public void setLateDays(int lateDays) { this.lateDays = lateDays; }
    public int getHalfDays() { return halfDays; }
    public void setHalfDays(int halfDays) { this.halfDays = halfDays; }
    public int getAbsentDays() { return absentDays; }
    public void setAbsentDays(int absentDays) { this.absentDays = absentDays; }
    public int getAbsentDeductions() { return absentDeductions; }
    public void setAbsentDeductions(int absentDeductions) { this.absentDeductions = absentDeductions; }
    public int getHalfDayDeductions() { return halfDayDeductions; }
    public void setHalfDayDeductions(int halfDayDeductions) { this.halfDayDeductions = halfDayDeductions; }
    public int getLateDeductionChunks() { return lateDeductionChunks; }
    public void setLateDeductionChunks(int lateDeductionChunks) { this.lateDeductionChunks = lateDeductionChunks; }
    public BigDecimal getDeductedAmount() { return deductedAmount; }
    public void setDeductedAmount(BigDecimal deductedAmount) { this.deductedAmount = deductedAmount; }
    public BigDecimal getFinalSalary() { return finalSalary; }
    public void setFinalSalary(BigDecimal finalSalary) { this.finalSalary = finalSalary; }
}