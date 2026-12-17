package com.equipit.controller;

import com.equipit.dto.BorrowRequest;
import com.equipit.model.Equipment;
import com.equipit.services.EquipmentService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/equipment")
@CrossOrigin(origins = "*")
public class EquipmentController {
    private final EquipmentService service;

    public EquipmentController(EquipmentService service) {
        this.service = service;
    }

    @GetMapping
    public List<Equipment> findAll() {
        return service.findAll();
    }

    @PostMapping
    public ResponseEntity<Equipment> createEquipment(@Valid @RequestBody Equipment request) {
        Equipment created = service.createEquipment(request.getName(), request.getCategory());
        return ResponseEntity.ok(created);
    }

    @PutMapping("/{id}/borrow")
    public ResponseEntity<Equipment> borrow(@PathVariable Long id, @Valid @RequestBody BorrowRequest request) {
        return ResponseEntity.ok(service.borrowEquipment(id, request.firstName(), request.lastName()));
    }

    @PutMapping("/{id}/return")
    public ResponseEntity<Equipment> returnEquipment(@PathVariable Long id) {
        return ResponseEntity.ok(service.returnEquipment(id));
    }
}