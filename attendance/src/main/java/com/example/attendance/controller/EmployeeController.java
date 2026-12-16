package com.example.attendance.controller;

import com.example.attendance.dto.EmployeeRequest;
import com.example.attendance.entity.Employee;
import com.example.attendance.entity.FaceImage;
import com.example.attendance.service.EmployeeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/employees")
public class EmployeeController {
    private final EmployeeService service;

    public EmployeeController(EmployeeService service) {
        this.service = service;
    }

    @GetMapping
    public List<Employee> getAll() {
        return service.getAll();
    }

    @GetMapping("/{id}")
    public Employee getById(@PathVariable Long id) {
        return service.getById(id);
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody EmployeeRequest req) {
        try {
            Employee emp = service.create(req);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Employee created",
                    "employeeId", emp.getId()
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody EmployeeRequest req) {
        try {
            Employee emp = service.update(id, req);
            return ResponseEntity.ok(Map.of("success", true, "message", "Updated", "employeeId", emp.getId()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok(Map.of("success", true, "message", "Deleted"));
    }

    @GetMapping("/{id}/faces")
    public List<FaceImage> getFaces(@PathVariable Long id) {
        return service.getFaceImages(id);
    }
}