package com.driveease.maintenance.service;

import com.driveease.maintenance.dto.MaintenanceDto;
import com.driveease.maintenance.dto.MaintenanceRequest;
import com.driveease.maintenance.entity.MaintenanceRecord;
import com.driveease.maintenance.exception.ApiException;
import com.driveease.maintenance.repository.MaintenanceRepository;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
public class MaintenanceService {

    private static final List<MaintenanceRecord.MaintenanceStatus> BLOCKING_STATUSES = List.of(
            MaintenanceRecord.MaintenanceStatus.SCHEDULED,
            MaintenanceRecord.MaintenanceStatus.IN_PROGRESS
    );

    private final MaintenanceRepository maintenanceRepository;
    private final RestTemplate restTemplate;
    private final TransactionTemplate transactionTemplate;

    public MaintenanceService(MaintenanceRepository maintenanceRepository,
                              RestTemplate restTemplate,
                              TransactionTemplate transactionTemplate) {
        this.maintenanceRepository = maintenanceRepository;
        this.restTemplate = restTemplate;
        this.transactionTemplate = transactionTemplate;
    }

    public MaintenanceDto addMaintenance(MaintenanceRequest request) {
        if (request.getExpectedCompletionDate().isBefore(request.getStartDate())) {
            throw new ApiException(400, "Expected completion date must be on or after the start date.");
        }

        Map<String, Object> vehicle = fetchVehicle(request.getVehicleId());
        MaintenanceRecord.MaintenanceStatus status = parseStatus(
                request.getMaintenanceStatus(), MaintenanceRecord.MaintenanceStatus.SCHEDULED);

        MaintenanceRecord saved = transactionTemplate.execute(tx -> {
            MaintenanceRecord record = new MaintenanceRecord();
            record.setVehicleId(request.getVehicleId());
            record.setVehicleName(String.valueOf(vehicle.get("vehicleName")));
            record.setRegistrationNumber(String.valueOf(vehicle.get("registrationNumber")));
            record.setMaintenanceType(request.getMaintenanceType().trim());
            record.setDescription(request.getDescription().trim());
            record.setStartDate(request.getStartDate());
            record.setExpectedCompletionDate(request.getExpectedCompletionDate());
            record.setActualCompletionDate(request.getActualCompletionDate());
            record.setMaintenanceCost(request.getMaintenanceCost() != null ? request.getMaintenanceCost() : BigDecimal.ZERO);
            record.setMaintenanceStatus(status);
            record.setRemarks(request.getRemarks() != null ? request.getRemarks().trim() : "");

            if (status == MaintenanceRecord.MaintenanceStatus.COMPLETED && record.getActualCompletionDate() == null) {
                record.setActualCompletionDate(LocalDate.now());
            }

            return maintenanceRepository.save(record);
        });

        syncVehicleStatus(saved.getVehicleId());

        notifyAdmins("Vehicle Maintenance " + saved.getMaintenanceStatus().name(),
                saved.getVehicleName() + " (" + saved.getRegistrationNumber() + ") maintenance: " + saved.getMaintenanceType(),
                "MAINTENANCE");

        return MaintenanceDto.fromEntity(saved);
    }

    public MaintenanceDto updateMaintenance(Long id, MaintenanceRequest request) {
        if (request.getExpectedCompletionDate().isBefore(request.getStartDate())) {
            throw new ApiException(400, "Expected completion date must be on or after the start date.");
        }

        MaintenanceRecord saved = transactionTemplate.execute(tx -> {
            MaintenanceRecord record = maintenanceRepository.findById(id)
                    .orElseThrow(() -> new ApiException(404, "Maintenance record not found."));

            MaintenanceRecord.MaintenanceStatus status = parseStatus(
                    request.getMaintenanceStatus(), record.getMaintenanceStatus());

            record.setMaintenanceType(request.getMaintenanceType().trim());
            record.setDescription(request.getDescription().trim());
            record.setStartDate(request.getStartDate());
            record.setExpectedCompletionDate(request.getExpectedCompletionDate());
            record.setActualCompletionDate(request.getActualCompletionDate());
            record.setMaintenanceCost(request.getMaintenanceCost() != null ? request.getMaintenanceCost() : record.getMaintenanceCost());
            record.setMaintenanceStatus(status);
            record.setRemarks(request.getRemarks() != null ? request.getRemarks().trim() : record.getRemarks());

            if (status == MaintenanceRecord.MaintenanceStatus.COMPLETED && record.getActualCompletionDate() == null) {
                record.setActualCompletionDate(LocalDate.now());
            }

            return maintenanceRepository.save(record);
        });

        syncVehicleStatus(saved.getVehicleId());

        if (saved.getMaintenanceStatus() == MaintenanceRecord.MaintenanceStatus.COMPLETED) {
            notifyAdmins("Maintenance Completed",
                    saved.getVehicleName() + " completed maintenance (" + saved.getMaintenanceType() + "). Availability recalculated.",
                    "MAINTENANCE_COMPLETED");
        }

        return MaintenanceDto.fromEntity(saved);
    }

    public List<MaintenanceDto> getAllRecords() {
        return maintenanceRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(MaintenanceDto::fromEntity)
                .toList();
    }

    public MaintenanceDto getById(Long id) {
        return MaintenanceDto.fromEntity(maintenanceRepository.findById(id)
                .orElseThrow(() -> new ApiException(404, "Maintenance record not found.")));
    }

    public List<MaintenanceDto> getByVehicleId(Long vehicleId) {
        return maintenanceRepository.findByVehicleIdOrderByStartDateDesc(vehicleId)
                .stream()
                .map(MaintenanceDto::fromEntity)
                .toList();
    }

    public boolean checkOverlap(Long vehicleId, LocalDate startDate, LocalDate endDate) {
        return !maintenanceRepository.findOverlappingMaintenance(vehicleId, startDate, endDate, BLOCKING_STATUSES).isEmpty();
    }

    public List<Long> getUnavailableVehicleIds(LocalDate startDate, LocalDate endDate) {
        return maintenanceRepository.findUnavailableVehicleIds(startDate, endDate, BLOCKING_STATUSES);
    }

    public boolean hasActiveMaintenance(Long vehicleId) {
        return maintenanceRepository.countByVehicleIdAndMaintenanceStatus(
                vehicleId, MaintenanceRecord.MaintenanceStatus.IN_PROGRESS) > 0;
    }

    public boolean vehicleHasMaintenance(Long vehicleId) {
        return maintenanceRepository.existsByVehicleId(vehicleId);
    }

    public Map<String, Object> getStatistics() {
        List<MaintenanceRecord> all = maintenanceRepository.findAll();
        long scheduled = all.stream().filter(m -> m.getMaintenanceStatus() == MaintenanceRecord.MaintenanceStatus.SCHEDULED).count();
        long inProgress = all.stream().filter(m -> m.getMaintenanceStatus() == MaintenanceRecord.MaintenanceStatus.IN_PROGRESS).count();
        long completed = all.stream().filter(m -> m.getMaintenanceStatus() == MaintenanceRecord.MaintenanceStatus.COMPLETED).count();
        long cancelled = all.stream().filter(m -> m.getMaintenanceStatus() == MaintenanceRecord.MaintenanceStatus.CANCELLED).count();
        BigDecimal totalCost = all.stream()
                .filter(m -> m.getMaintenanceStatus() != MaintenanceRecord.MaintenanceStatus.CANCELLED)
                .map(MaintenanceRecord::getMaintenanceCost)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalRecords", all.size());
        stats.put("scheduledCount", scheduled);
        stats.put("inProgressCount", inProgress);
        stats.put("completedCount", completed);
        stats.put("cancelledCount", cancelled);
        stats.put("totalMaintenanceCost", totalCost);
        return stats;
    }

    public Map<String, Object> getVehicleLifecycle(Long vehicleId) {
        Map<String, Object> vehicle = fetchVehicle(vehicleId);
        List<MaintenanceDto> maintenanceHistory = getByVehicleId(vehicleId);
        List<Map<String, Object>> rentalHistory = fetchRentalHistory(vehicleId);

        BigDecimal totalMaintenanceCost = maintenanceHistory.stream()
                .filter(m -> !"CANCELLED".equalsIgnoreCase(m.getMaintenanceStatus()))
                .map(MaintenanceDto::getMaintenanceCost)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long totalRentals = rentalHistory.size();
        long completedRentals = rentalHistory.stream()
                .filter(b -> "COMPLETED".equalsIgnoreCase(String.valueOf(b.get("bookingStatus"))))
                .count();

        BigDecimal totalRevenue = rentalHistory.stream()
                .filter(b -> List.of("CONFIRMED", "ACTIVE", "COMPLETED")
                        .contains(String.valueOf(b.get("bookingStatus"))))
                .map(b -> new BigDecimal(String.valueOf(b.getOrDefault("totalAmount", "0"))))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> lifecycle = new LinkedHashMap<>();
        lifecycle.put("vehicle", vehicle);
        lifecycle.put("maintenanceHistory", maintenanceHistory);
        lifecycle.put("rentalHistory", rentalHistory);
        lifecycle.put("totalMaintenanceCost", totalMaintenanceCost);
        lifecycle.put("totalRentals", totalRentals);
        lifecycle.put("completedRentals", completedRentals);
        lifecycle.put("totalRevenue", totalRevenue);
        return lifecycle;
    }

    private void syncVehicleStatus(Long vehicleId) {
        try {
            if (hasActiveMaintenance(vehicleId)) {
                restTemplate.exchange(
                        "http://VEHICLE-SERVICE/api/vehicles/internal/" + vehicleId + "/status",
                        HttpMethod.PUT, new HttpEntity<>(Map.of("status", "MAINTENANCE")), Void.class);
            } else {
                restTemplate.postForObject(
                        "http://BOOKING-SERVICE/api/bookings/internal/vehicle/" + vehicleId + "/sync",
                        null, Void.class);
            }
        } catch (Exception ignored) {
        }
    }

    private Map<String, Object> fetchVehicle(Long vehicleId) {
        try {
            Map<String, Object> vehicle = restTemplate.exchange(
                    "http://VEHICLE-SERVICE/api/vehicles/internal/" + vehicleId,
                    HttpMethod.GET, null, new ParameterizedTypeReference<Map<String, Object>>() {}
            ).getBody();
            if (vehicle == null) {
                throw new ApiException(404, "Vehicle not found.");
            }
            return vehicle;
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ApiException(503, "Unable to connect to Vehicle Service.");
        }
    }

    private List<Map<String, Object>> fetchRentalHistory(Long vehicleId) {
        try {
            List<Map<String, Object>> list = restTemplate.exchange(
                    "http://BOOKING-SERVICE/api/bookings/internal/vehicle/" + vehicleId + "/history",
                    HttpMethod.GET, null, new ParameterizedTypeReference<List<Map<String, Object>>>() {}
            ).getBody();
            return list != null ? list : List.of();
        } catch (Exception ex) {
            return List.of();
        }
    }

    private void notifyAdmins(String title, String message, String type) {
        try {
            restTemplate.postForObject(
                    "http://USER-SERVICE/api/notifications/internal/admins",
                    Map.of("title", title, "message", message, "notificationType", type),
                    Void.class
            );
        } catch (Exception ignored) {
        }
    }

    private MaintenanceRecord.MaintenanceStatus parseStatus(String raw, MaintenanceRecord.MaintenanceStatus fallback) {
        if (raw == null || raw.isBlank()) {
            return fallback;
        }
        try {
            return MaintenanceRecord.MaintenanceStatus.valueOf(raw.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ApiException(400, "Invalid maintenance status: " + raw);
        }
    }
}
