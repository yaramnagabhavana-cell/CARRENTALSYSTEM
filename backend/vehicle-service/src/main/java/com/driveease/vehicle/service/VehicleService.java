package com.driveease.vehicle.service;

import com.driveease.vehicle.dto.VehicleDto;
import com.driveease.vehicle.dto.VehicleRequest;
import com.driveease.vehicle.entity.Vehicle;
import com.driveease.vehicle.exception.ApiException;
import com.driveease.vehicle.repository.VehicleRepository;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Stream;

@Service
public class VehicleService {

    private final VehicleRepository vehicleRepository;
    private final RestTemplate restTemplate;

    public VehicleService(VehicleRepository vehicleRepository, RestTemplate restTemplate) {
        this.vehicleRepository = vehicleRepository;
        this.restTemplate = restTemplate;
    }

    public List<VehicleDto> getAllPublicVehicles() {
        return vehicleRepository.findByAvailabilityStatusNotOrderByCreatedAtDesc(Vehicle.AvailabilityStatus.INACTIVE)
                .stream()
                .map(VehicleDto::fromEntity)
                .toList();
    }

    public List<VehicleDto> getAllVehiclesForAdmin() {
        return vehicleRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(VehicleDto::fromEntity)
                .toList();
    }

    public VehicleDto getVehicleById(Long id) {
        Vehicle v = vehicleRepository.findById(id)
                .orElseThrow(() -> new ApiException(404, "Vehicle not found."));
        return VehicleDto.fromEntity(v);
    }

    @Transactional
    public VehicleDto addVehicle(VehicleRequest request) {
        String regNum = request.getRegistrationNumber().trim().toUpperCase();
        if (vehicleRepository.existsByRegistrationNumberIgnoreCase(regNum)) {
            throw new ApiException(409, "A vehicle with this registration number already exists.");
        }

        Vehicle v = new Vehicle();
        mapRequestToEntity(request, v);
        v.setRegistrationNumber(regNum);
        v.setAvailabilityStatus(parseStatus(request.getAvailabilityStatus(), Vehicle.AvailabilityStatus.AVAILABLE));

        return VehicleDto.fromEntity(vehicleRepository.save(v));
    }

    @Transactional
    public VehicleDto updateVehicle(Long id, VehicleRequest request) {
        Vehicle v = vehicleRepository.findById(id)
                .orElseThrow(() -> new ApiException(404, "Vehicle not found."));

        String regNum = request.getRegistrationNumber().trim().toUpperCase();
        vehicleRepository.findByRegistrationNumberIgnoreCase(regNum).ifPresent(existing -> {
            if (!existing.getVehicleId().equals(id)) {
                throw new ApiException(409, "A vehicle with this registration number already exists.");
            }
        });

        mapRequestToEntity(request, v);
        v.setRegistrationNumber(regNum);
        if (request.getAvailabilityStatus() != null && !request.getAvailabilityStatus().isBlank()) {
            v.setAvailabilityStatus(parseStatus(request.getAvailabilityStatus(), v.getAvailabilityStatus()));
        }

        return VehicleDto.fromEntity(vehicleRepository.save(v));
    }

    @Transactional
    public VehicleDto updateAvailabilityStatus(Long id, String status) {
        Vehicle v = vehicleRepository.findById(id)
                .orElseThrow(() -> new ApiException(404, "Vehicle not found."));
        v.setAvailabilityStatus(parseStatus(status, v.getAvailabilityStatus()));
        return VehicleDto.fromEntity(vehicleRepository.save(v));
    }

    @Transactional
    public VehicleDto updateMileage(Long id, Integer mileage) {
        Vehicle v = vehicleRepository.findById(id)
                .orElseThrow(() -> new ApiException(404, "Vehicle not found."));
        if (mileage != null && mileage >= v.getCurrentMileage()) {
            v.setCurrentMileage(mileage);
        }
        return VehicleDto.fromEntity(vehicleRepository.save(v));
    }

    @Transactional
    public Map<String, Object> deleteOrDeactivateVehicle(Long id) {
        Vehicle v = vehicleRepository.findById(id)
                .orElseThrow(() -> new ApiException(404, "Vehicle not found."));

        boolean hasBookings = checkHistoryExists("http://BOOKING-SERVICE/api/bookings/internal/vehicle/" + id + "/exists");
        boolean hasMaintenance = checkHistoryExists("http://MAINTENANCE-SERVICE/api/maintenance/internal/vehicle/" + id + "/exists");

        if (hasBookings || hasMaintenance) {
            v.setAvailabilityStatus(Vehicle.AvailabilityStatus.INACTIVE);
            vehicleRepository.save(v);
            return Map.of(
                    "deactivated", true,
                    "message", "Vehicle has existing rental or maintenance history and was safely deactivated."
            );
        }

        vehicleRepository.delete(v);
        return Map.of(
                "deactivated", false,
                "message", "Vehicle deleted successfully."
        );
    }

    public List<VehicleDto> searchAndFilter(String q,
                                            String category,
                                            String fuelType,
                                            String transmission,
                                            Integer seatingCapacity,
                                            BigDecimal minPrice,
                                            BigDecimal maxPrice,
                                            String status,
                                            String pickupDateTime,
                                            String returnDateTime,
                                            String sort,
                                            boolean onlyAvailable) {
        List<Vehicle> all = vehicleRepository.findByAvailabilityStatusNotOrderByCreatedAtDesc(
                Vehicle.AvailabilityStatus.INACTIVE
        );

        Set<Long> blockedVehicleIds = new HashSet<>();
        boolean hasDateFilter = pickupDateTime != null && !pickupDateTime.isBlank()
                && returnDateTime != null && !returnDateTime.isBlank();

        if (hasDateFilter) {
            blockedVehicleIds.addAll(fetchBlockedIds(
                    "http://BOOKING-SERVICE/api/bookings/internal/unavailable-vehicles?pickupDateTime="
                            + pickupDateTime + "&returnDateTime=" + returnDateTime));
            String startDate = pickupDateTime.substring(0, 10);
            String endDate = returnDateTime.substring(0, 10);
            blockedVehicleIds.addAll(fetchBlockedIds(
                    "http://MAINTENANCE-SERVICE/api/maintenance/internal/unavailable-vehicles?startDate="
                            + startDate + "&endDate=" + endDate));
        }

        Stream<Vehicle> stream = all.stream();

        if (hasDateFilter) {
            stream = stream.filter(v -> !blockedVehicleIds.contains(v.getVehicleId()));
        } else if (onlyAvailable) {
            stream = stream.filter(v -> v.getAvailabilityStatus() == Vehicle.AvailabilityStatus.AVAILABLE);
        }

        if (q != null && !q.isBlank()) {
            String query = q.trim().toLowerCase();
            stream = stream.filter(v ->
                    v.getVehicleName().toLowerCase().contains(query)
                            || v.getBrand().toLowerCase().contains(query)
                            || v.getModel().toLowerCase().contains(query)
                            || v.getCategory().toLowerCase().contains(query));
        }

        if (category != null && !category.isBlank() && !"ALL".equalsIgnoreCase(category)) {
            stream = stream.filter(v -> v.getCategory().equalsIgnoreCase(category.trim()));
        }
        if (fuelType != null && !fuelType.isBlank() && !"ALL".equalsIgnoreCase(fuelType)) {
            stream = stream.filter(v -> v.getFuelType().equalsIgnoreCase(fuelType.trim()));
        }
        if (transmission != null && !transmission.isBlank() && !"ALL".equalsIgnoreCase(transmission)) {
            stream = stream.filter(v -> v.getTransmission().equalsIgnoreCase(transmission.trim()));
        }
        if (seatingCapacity != null && seatingCapacity > 0) {
            stream = stream.filter(v -> v.getSeatingCapacity() >= seatingCapacity);
        }
        if (minPrice != null) {
            stream = stream.filter(v -> v.getDailyPrice().compareTo(minPrice) >= 0);
        }
        if (maxPrice != null) {
            stream = stream.filter(v -> v.getDailyPrice().compareTo(maxPrice) <= 0);
        }
        if (status != null && !status.isBlank() && !"ALL".equalsIgnoreCase(status)) {
            stream = stream.filter(v -> v.getAvailabilityStatus().name().equalsIgnoreCase(status.trim()));
        }

        Comparator<Vehicle> comparator = switch (sort != null ? sort : "") {
            case "price_asc" -> Comparator.comparing(Vehicle::getDailyPrice);
            case "price_desc" -> Comparator.comparing(Vehicle::getDailyPrice).reversed();
            case "name_asc" -> Comparator.comparing(Vehicle::getVehicleName, String.CASE_INSENSITIVE_ORDER);
            default -> Comparator.comparing(Vehicle::getCreatedAt).reversed();
        };

        return stream.sorted(comparator).map(VehicleDto::fromEntity).toList();
    }

    public Map<String, Object> getFleetStatistics() {
        List<Vehicle> all = vehicleRepository.findAll();
        long total = all.size();
        long available = all.stream().filter(v -> v.getAvailabilityStatus() == Vehicle.AvailabilityStatus.AVAILABLE).count();
        long booked = all.stream().filter(v -> v.getAvailabilityStatus() == Vehicle.AvailabilityStatus.BOOKED).count();
        long rented = all.stream().filter(v -> v.getAvailabilityStatus() == Vehicle.AvailabilityStatus.RENTED).count();
        long maintenance = all.stream().filter(v -> v.getAvailabilityStatus() == Vehicle.AvailabilityStatus.MAINTENANCE).count();
        long inactive = all.stream().filter(v -> v.getAvailabilityStatus() == Vehicle.AvailabilityStatus.INACTIVE).count();

        Map<String, Long> categoryCounts = new LinkedHashMap<>();
        for (Vehicle v : all) {
            categoryCounts.merge(v.getCategory(), 1L, Long::sum);
        }

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalVehicles", total);
        stats.put("availableVehicles", available);
        stats.put("bookedVehicles", booked);
        stats.put("rentedVehicles", rented);
        stats.put("maintenanceVehicles", maintenance);
        stats.put("inactiveVehicles", inactive);
        stats.put("categoryDistribution", categoryCounts);
        return stats;
    }

    private boolean checkHistoryExists(String url) {
        try {
            Map<String, Boolean> res = restTemplate.exchange(
                    url, HttpMethod.GET, null, new ParameterizedTypeReference<Map<String, Boolean>>() {}
            ).getBody();
            return res != null && Boolean.TRUE.equals(res.get("exists"));
        } catch (Exception ex) {
            return true;
        }
    }

    private List<Long> fetchBlockedIds(String url) {
        try {
            List<Long> ids = restTemplate.exchange(
                    url, HttpMethod.GET, null, new ParameterizedTypeReference<List<Long>>() {}
            ).getBody();
            return ids != null ? ids : List.of();
        } catch (Exception ex) {
            return List.of();
        }
    }

    private void mapRequestToEntity(VehicleRequest req, Vehicle v) {
        v.setVehicleName(req.getVehicleName().trim());
        v.setBrand(req.getBrand().trim());
        v.setModel(req.getModel().trim());
        v.setCategory(req.getCategory().trim());
        v.setFuelType(req.getFuelType().trim());
        v.setTransmission(req.getTransmission().trim());
        v.setSeatingCapacity(req.getSeatingCapacity());
        v.setManufacturingYear(req.getManufacturingYear());
        v.setColor(req.getColor().trim());
        v.setDailyPrice(req.getDailyPrice());
        v.setDescription(req.getDescription() != null ? req.getDescription().trim() : "");
        v.setImageUrl(req.getImageUrl() != null ? req.getImageUrl().trim() : "");
        v.setCurrentMileage(req.getCurrentMileage() != null ? req.getCurrentMileage() : 0);
    }

    private Vehicle.AvailabilityStatus parseStatus(String raw, Vehicle.AvailabilityStatus fallback) {
        if (raw == null || raw.isBlank()) {
            return fallback;
        }
        try {
            return Vehicle.AvailabilityStatus.valueOf(raw.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ApiException(400, "Invalid availability status: " + raw);
        }
    }
}
