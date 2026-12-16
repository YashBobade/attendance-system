package com.example.attendance.service;

import com.example.attendance.dto.EmployeeRequest;
import com.example.attendance.dto.FaceImageRequest;
import com.example.attendance.entity.Employee;
import com.example.attendance.entity.FaceImage;
import com.example.attendance.repository.EmployeeRepository;
import com.example.attendance.repository.FaceImageRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class EmployeeService {
    private final EmployeeRepository employeeRepo;
    private final FaceImageRepository faceRepo;

    public EmployeeService(EmployeeRepository employeeRepo, FaceImageRepository faceRepo) {
        this.employeeRepo = employeeRepo;
        this.faceRepo = faceRepo;
    }

    public List<Employee> getAll() {
        return employeeRepo.findAll();
    }

    public Employee getById(Long id) {
        return employeeRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
    }

    @Transactional
    public Employee create(EmployeeRequest req) {
        if (employeeRepo.existsByEmployeeCode(req.getEmployeeCode())) {
            throw new RuntimeException("Employee code already exists");
        }
        Employee emp = new Employee();
        emp.setEmployeeCode(req.getEmployeeCode());
        emp.setName(req.getName());
        emp.setEmail(req.getEmail());
        emp.setPhone(req.getPhone());
        emp.setMonthlySalary(req.getMonthlySalary());
        emp.setJoinDate(req.getJoinDate() != null ? req.getJoinDate() : LocalDate.now());
        emp.setActive(true);
        emp = employeeRepo.save(emp);

        // Save face images
        if (req.getFaceImages() != null) {
            for (FaceImageRequest f : req.getFaceImages()) {
                FaceImage fi = new FaceImage();
                fi.setEmployeeId(emp.getId());
                fi.setAngle(FaceImage.Angle.valueOf(f.getAngle().toUpperCase()));
                fi.setImageData(f.getImageData());
                faceRepo.save(fi);
            }
        }
        return emp;
    }

    @Transactional
    public Employee update(Long id, EmployeeRequest req) {
        Employee emp = getById(id);
        emp.setName(req.getName());
        emp.setEmail(req.getEmail());
        emp.setPhone(req.getPhone());
        emp.setMonthlySalary(req.getMonthlySalary());
        if (req.getJoinDate() != null) emp.setJoinDate(req.getJoinDate());
        return employeeRepo.save(emp);
    }

    @Transactional
    public void delete(Long id) {
        faceRepo.deleteByEmployeeId(id);
        employeeRepo.deleteById(id);
    }

    public List<FaceImage> getFaceImages(Long employeeId) {
        return faceRepo.findByEmployeeId(employeeId);
    }
}