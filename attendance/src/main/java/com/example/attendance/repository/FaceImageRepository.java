package com.example.attendance.repository;

import com.example.attendance.entity.FaceImage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FaceImageRepository extends JpaRepository<FaceImage, Long> {
    List<FaceImage> findByEmployeeId(Long employeeId);
    void deleteByEmployeeId(Long employeeId);
}