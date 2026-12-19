package com.equipit.controller;

import com.equipit.dto.BorrowRequest;
import com.equipit.model.Equipment;
import com.equipit.services.EquipmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/equipment")
@CrossOrigin(origins = "*")
@Tag(name = "Équipements", description = "Gestion, emprunt et retour des équipements")
public class EquipmentController {

    private final EquipmentService service;

    public EquipmentController(EquipmentService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Lister tous les équipements")
    @ApiResponse(responseCode = "200", description = "Liste récupérée")
    public List<Equipment> findAll() {
        return service.findAll();
    }

    @PostMapping
    @Operation(summary = "Créer un équipement")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Équipement créé"),
            @ApiResponse(
                    responseCode = "400",
                    description = "Données invalides (nom ou catégorie manquant)",
                    content = @Content(schema = @Schema(implementation = ProblemDetail.class))
            )
    })
    public ResponseEntity<Equipment> createEquipment(@Valid @RequestBody Equipment request) {
        Equipment created = service.createEquipment(request.getName(), request.getCategory());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}/borrow")
    @Operation(summary = "Emprunter un équipement")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Équipement emprunté"),
            @ApiResponse(
                    responseCode = "400",
                    description = "Requête invalide ou équipement déjà emprunté",
                    content = @Content(schema = @Schema(implementation = ProblemDetail.class))
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Équipement introuvable",
                    content = @Content(schema = @Schema(implementation = ProblemDetail.class))
            )
    })
    public ResponseEntity<Equipment> borrow(
            @PathVariable Long id,
            @Valid @RequestBody BorrowRequest request) {
        return ResponseEntity.ok(
                service.borrowEquipment(id, request.firstName(), request.lastName())
        );
    }

    @PutMapping("/{id}/return")
    @Operation(summary = "Retourner un équipement")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Équipement retourné"),
            @ApiResponse(
                    responseCode = "400",
                    description = "L'équipement n'est pas actuellement emprunté",
                    content = @Content(schema = @Schema(implementation = ProblemDetail.class))
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Équipement introuvable",
                    content = @Content(schema = @Schema(implementation = ProblemDetail.class))
            )
    })
    public ResponseEntity<Equipment> returnEquipment(@PathVariable Long id) {
        return ResponseEntity.ok(service.returnEquipment(id));
    }
}