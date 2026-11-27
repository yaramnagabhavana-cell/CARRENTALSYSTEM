package com.driveease.vehicle.controller;

import com.driveease.vehicle.dto.VehicleDto;
import com.driveease.vehicle.dto.VehicleRequest;
import com.driveease.vehicle.service.VehicleService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/vehicles")
public class VehicleController {

    private final VehicleService vehicleService;

    public VehicleController(VehicleService vehicleService) {
        this.vehicleService = vehicleService;
    }

    @GetMapping
    public ResponseEntity<List<VehicleDto>> getAllVehicles() {
        return ResponseEntity.ok(vehicleService.getAllPublicVehicles());
    }

    @GetMapping("/{id}")
    public ResponseEntity<VehicleDto> getVehicleById(@PathVariable Long id) {
        return ResponseEntity.ok(vehicleService.getVehicleById(id));
    }

    @GetMapping("/search")
    public ResponseEntity<List<VehicleDto>> searchVehicles(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String fuelType,
            @RequestParam(required = false) String transmission,
            @RequestParam(required = false) Integer seatingCapacity,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String pickupDateTime,
            @RequestParam(required = false) String returnDateTime,
            @RequestParam(required = false) String sort) {
        return ResponseEntity.ok(vehicleService.searchAndFilter(
                q, category, fuelType, transmission, seatingCapacity,
                minPrice, maxPrice, status, pickupDateTime, returnDateTime, sort, false));
    }

    @GetMapping("/available")
    public ResponseEntity<List<VehicleDto>> getAvailableVehicles(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String fuelType,
            @RequestParam(required = false) String transmission,
            @RequestParam(required = false) Integer seatingCapacity,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String pickupDateTime,
            @RequestParam(required = false) String returnDateTime,
            @RequestParam(required = false) String sort) {
        return ResponseEntity.ok(vehicleService.searchAndFilter(
                q, category, fuelType, transmission, seatingCapacity,
                minPrice, maxPrice, null, pickupDateTime, returnDateTime, sort, true));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<VehicleDto> addVehicle(@Valid @RequestBody VehicleRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(vehicleService.addVehicle(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<VehicleDto> updateVehicle(@PathVariable Long id,
                                                    @Valid @RequestBody VehicleRequest request) {
        return ResponseEntity.ok(vehicleService.updateVehicle(id, request));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<VehicleDto> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(vehicleService.updateAvailabilityStatus(id, body.get("status")));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> deleteVehicle(@PathVariable Long id) {
        return ResponseEntity.ok(vehicleService.deleteOrDeactivateVehicle(id));
    }

    @GetMapping("/internal/{id}")
    public ResponseEntity<VehicleDto> getInternalVehicle(@PathVariable Long id) {
        return ResponseEntity.ok(vehicleService.getVehicleById(id));
    }

    @PutMapping("/internal/{id}/status")
    public ResponseEntity<VehicleDto> updateStatusInternal(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(vehicleService.updateAvailabilityStatus(id, body.get("status")));
    }

    @PutMapping("/internal/{id}/mileage")
    public ResponseEntity<VehicleDto> updateMileageInternal(@PathVariable Long id, @RequestBody Map<String, Integer> body) {
        return ResponseEntity.ok(vehicleService.updateMileage(id, body.get("mileage")));
    }

    @GetMapping("/internal/statistics")
    public ResponseEntity<Map<String, Object>> getStatisticsInternal() {
        return ResponseEntity.ok(vehicleService.getFleetStatistics());
    }
}
