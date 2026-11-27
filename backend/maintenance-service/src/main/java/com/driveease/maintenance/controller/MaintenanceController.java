package com.driveease.maintenance.controller;

import com.driveease.maintenance.dto.MaintenanceDto;
import com.driveease.maintenance.dto.MaintenanceRequest;
import com.driveease.maintenance.service.MaintenanceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/maintenance")
public class MaintenanceController {

    private final MaintenanceService maintenanceService;

    public MaintenanceController(MaintenanceService maintenanceService) {
        this.maintenanceService = maintenanceService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MaintenanceDto> add(@Valid @RequestBody MaintenanceRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(maintenanceService.addMaintenance(request));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<MaintenanceDto>> getAll() {
        return ResponseEntity.ok(maintenanceService.getAllRecords());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MaintenanceDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(maintenanceService.getById(id));
    }

    @GetMapping("/vehicle/{vehicleId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<MaintenanceDto>> getByVehicle(@PathVariable Long vehicleId) {
        return ResponseEntity.ok(maintenanceService.getByVehicleId(vehicleId));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MaintenanceDto> update(@PathVariable Long id,
                                                 @Valid @RequestBody MaintenanceRequest request) {
        return ResponseEntity.ok(maintenanceService.updateMaintenance(id, request));
    }

    @GetMapping("/lifecycle/{vehicleId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getLifecycle(@PathVariable Long vehicleId) {
        return ResponseEntity.ok(maintenanceService.getVehicleLifecycle(vehicleId));
    }

    @GetMapping("/internal/check-overlap")
    public ResponseEntity<Map<String, Boolean>> checkOverlap(@RequestParam Long vehicleId,
                                                             @RequestParam String startDate,
                                                             @RequestParam String endDate) {
        boolean overlap = maintenanceService.checkOverlap(
                vehicleId, LocalDate.parse(startDate), LocalDate.parse(endDate));
        return ResponseEntity.ok(Map.of("overlap", overlap));
    }

    @GetMapping("/internal/unavailable-vehicles")
    public ResponseEntity<List<Long>> getUnavailableVehicles(@RequestParam String startDate,
                                                             @RequestParam String endDate) {
        return ResponseEntity.ok(maintenanceService.getUnavailableVehicleIds(
                LocalDate.parse(startDate), LocalDate.parse(endDate)));
    }

    @GetMapping("/internal/vehicle/{vehicleId}/active")
    public ResponseEntity<Map<String, Boolean>> hasActive(@PathVariable Long vehicleId) {
        return ResponseEntity.ok(Map.of("active", maintenanceService.hasActiveMaintenance(vehicleId)));
    }

    @GetMapping("/internal/vehicle/{vehicleId}/exists")
    public ResponseEntity<Map<String, Boolean>> exists(@PathVariable Long vehicleId) {
        return ResponseEntity.ok(Map.of("exists", maintenanceService.vehicleHasMaintenance(vehicleId)));
    }

    @GetMapping("/internal/statistics")
    public ResponseEntity<Map<String, Object>> getStatistics() {
        return ResponseEntity.ok(maintenanceService.getStatistics());
    }
}
