package com.equipit.services;

import com.equipit.model.Equipment;
import com.equipit.repository.EquipmentRepository;
import jakarta.persistence.EntityNotFoundException;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class EquipmentService {
    private final EquipmentRepository repository;

    public EquipmentService(EquipmentRepository repository) {
        this.repository = repository;
    }

    public List<Equipment> findAll() {
        return repository.findAll();
    }

    public Equipment borrowEquipment(Long id, String firstName, String lastName) {
        Equipment equipment = repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Équipement introuvable avec l'id : " + id));

        if (!equipment.isAvailable()) {
            throw new IllegalStateException("L'équipement " + id + " est déjà emprunté.");
        }

        equipment.setAvailable(false);
        equipment.setBorrowerFirstName(firstName);
        equipment.setBorrowerLastName(lastName);
        equipment.setBorrowedAt(LocalDate.now());

        return repository.save(equipment);
    }

    public Equipment returnEquipment(Long id) {
        Equipment equipment = repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Équipement introuvable avec l'id : " + id));

        if (equipment.isAvailable()) {
            throw new IllegalStateException("L'équipement " + id + " n'est pas emprunté.");
        }

        equipment.setAvailable(true);
        equipment.setBorrowerFirstName(null);
        equipment.setBorrowerLastName(null);
        equipment.setLastReturnedAt(LocalDate.now());

        return repository.save(equipment);
    }

    public Equipment createEquipment(String name, String category) {
        Equipment equipment = new Equipment(name, category);
        return repository.save(equipment);
    }
}