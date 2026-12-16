package com.example.attendance.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class EmployeeRequest {
    private String employeeCode;
    private String name;
    private String email;
    private String phone;
    private BigDecimal monthlySalary;
    private LocalDate joinDate;
    private List<FaceImageRequest> faceImages;

    public String getEmployeeCode() { return employeeCode; }
    public void setEmployeeCode(String employeeCode) { this.employeeCode = employeeCode; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public BigDecimal getMonthlySalary() { return monthlySalary; }
    public void setMonthlySalary(BigDecimal monthlySalary) { this.monthlySalary = monthlySalary; }
    public LocalDate getJoinDate() { return joinDate; }
    public void setJoinDate(LocalDate joinDate) { this.joinDate = joinDate; }
    public List<FaceImageRequest> getFaceImages() { return faceImages; }
    public void setFaceImages(List<FaceImageRequest> faceImages) { this.faceImages = faceImages; }
}