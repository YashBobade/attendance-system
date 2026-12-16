package com.example.attendance.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "face_image")
public class FaceImage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "employee_id", nullable = false)
    private Long employeeId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private Angle angle;

    @Column(name = "image_data", columnDefinition = "LONGTEXT", nullable = false)
    private String imageData;

    public enum Angle { LEFT, RIGHT, UP, FRONT, DOWN }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getEmployeeId() { return employeeId; }
    public void setEmployeeId(Long employeeId) { this.employeeId = employeeId; }
    public Angle getAngle() { return angle; }
    public void setAngle(Angle angle) { this.angle = angle; }
    public String getImageData() { return imageData; }
    public void setImageData(String imageData) { this.imageData = imageData; }
}