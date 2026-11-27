package com.driveease.maintenance.controller;

import com.driveease.maintenance.service.MaintenanceService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/vehicle-history")
@PreAuthorize("hasRole('ADMIN')")
public class AdminLifecycleController {

    private final MaintenanceService maintenanceService;

    public AdminLifecycleController(MaintenanceService maintenanceService) {
        this.maintenanceService = maintenanceService;
    }

    @GetMapping("/{vehicleId}")
    public ResponseEntity<Map<String, Object>> getVehicleLifecycle(@PathVariable Long vehicleId) {
        return ResponseEntity.ok(maintenanceService.getVehicleLifecycle(vehicleId));
    }
}
