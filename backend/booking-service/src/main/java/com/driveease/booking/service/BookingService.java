package com.driveease.booking.service;

import com.driveease.booking.dto.BookingDto;
import com.driveease.booking.dto.BookingStatusUpdateRequest;
import com.driveease.booking.dto.CreateBookingRequest;
import com.driveease.booking.entity.Booking;
import com.driveease.booking.exception.ApiException;
import com.driveease.booking.repository.BookingRepository;
import com.driveease.booking.repository.VehicleLockRepository;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpMethod;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class BookingService {

    private static final List<Booking.BookingStatus> BLOCKING_STATUSES = List.of(
            Booking.BookingStatus.PENDING,
            Booking.BookingStatus.CONFIRMED,
            Booking.BookingStatus.ACTIVE
    );

    private final BookingRepository bookingRepository;
    private final VehicleLockRepository vehicleLockRepository;
    private final RestTemplate restTemplate;

    public BookingService(BookingRepository bookingRepository,
                          VehicleLockRepository vehicleLockRepository,
                          RestTemplate restTemplate) {
        this.bookingRepository = bookingRepository;
        this.vehicleLockRepository = vehicleLockRepository;
        this.restTemplate = restTemplate;
    }

    @Transactional
    public BookingDto createBooking(Long customerId, CreateBookingRequest request) {
        LocalDateTime pickup = request.getPickupDateTime();
        LocalDateTime returnTime = request.getReturnDateTime();

        if (pickup.isBefore(LocalDateTime.now().minusMinutes(5))) {
            throw new ApiException(400, "Pickup date and time cannot be in the past.");
        }
        if (!returnTime.isAfter(pickup)) {
            throw new ApiException(400, "Return date must be after pickup date.");
        }

        // Acquire pessimistic lock per vehicle to prevent simultaneous double bookings
        vehicleLockRepository.ensureLockRow(request.getVehicleId());
        vehicleLockRepository.lockByVehicleId(request.getVehicleId())
                .orElseThrow(() -> new ApiException(500, "Unable to lock vehicle for booking."));

        Map<String, Object> vehicle = fetchVehicle(request.getVehicleId());
        String vehicleStatus = String.valueOf(vehicle.get("availabilityStatus"));
        if ("INACTIVE".equalsIgnoreCase(vehicleStatus)) {
            throw new ApiException(400, "This vehicle is currently inactive and cannot be booked.");
        }
        if ("MAINTENANCE".equalsIgnoreCase(vehicleStatus)) {
            throw new ApiException(409, "Vehicle is currently under maintenance.");
        }

        // Check overlapping maintenance periods
        if (hasMaintenanceOverlap(request.getVehicleId(), pickup.toLocalDate(), returnTime.toLocalDate())) {
            throw new ApiException(409, "Vehicle is scheduled for maintenance during the selected dates.");
        }

        // Check overlapping bookings
        List<Booking> overlapping = bookingRepository.findOverlappingBookings(
                request.getVehicleId(), pickup, returnTime, BLOCKING_STATUSES);
        if (!overlapping.isEmpty()) {
            throw new ApiException(409, "Vehicle is not available for the selected dates.");
        }

        Map<String, Object> user = fetchUser(customerId);
        if (!"ACTIVE".equalsIgnoreCase(String.valueOf(user.get("accountStatus")))) {
            throw new ApiException(403, "Your account is deactivated and cannot create bookings.");
        }

        long minutes = Duration.between(pickup, returnTime).toMinutes();
        int rentalDays = (int) Math.max(1, Math.ceil(minutes / 1440.0));
        BigDecimal dailyPrice = new BigDecimal(String.valueOf(vehicle.get("dailyPrice")));
        BigDecimal totalAmount = dailyPrice.multiply(BigDecimal.valueOf(rentalDays));

        Booking booking = new Booking();
        booking.setBookingReference(generateReference());
        booking.setCustomerId(customerId);
        booking.setCustomerName(String.valueOf(user.get("fullName")));
        booking.setCustomerEmail(String.valueOf(user.get("email")));
        booking.setVehicleId(request.getVehicleId());
        booking.setVehicleName(String.valueOf(vehicle.get("vehicleName")));
        booking.setVehicleBrand(String.valueOf(vehicle.get("brand")));
        booking.setVehicleModel(String.valueOf(vehicle.get("model")));
        booking.setVehicleRegistrationNumber(String.valueOf(vehicle.get("registrationNumber")));
        booking.setPickupDateTime(pickup);
        booking.setReturnDateTime(returnTime);
        booking.setPickupLocation(request.getPickupLocation().trim());
        booking.setDropoffLocation(request.getDropoffLocation().trim());
        booking.setRentalDays(rentalDays);
        booking.setDailyPrice(dailyPrice);
        booking.setTotalAmount(totalAmount);
        booking.setAdditionalCharges(BigDecimal.ZERO);
        booking.setBookingStatus(Booking.BookingStatus.PENDING);

        Booking saved = bookingRepository.save(booking);

        sendCustomerNotification(
                customerId,
                "Booking Request Submitted",
                "Your booking " + saved.getBookingReference() + " for " + saved.getVehicleName() + " has been submitted and is awaiting confirmation.",
                "BOOKING_CREATED"
        );
        sendAdminNotification(
                "New Booking Request",
                saved.getCustomerName() + " requested " + saved.getVehicleName() + " (" + saved.getBookingReference() + ").",
                "BOOKING_REQUEST"
        );

        return BookingDto.fromEntity(saved);
    }

    public List<BookingDto> getMyBookings(Long customerId) {
        return bookingRepository.findByCustomerIdOrderByCreatedAtDesc(customerId)
                .stream()
                .map(BookingDto::fromEntity)
                .toList();
    }

    public BookingDto getBookingById(Long id, Long requesterId, String role) {
        Booking b = bookingRepository.findById(id)
                .orElseThrow(() -> new ApiException(404, "Booking not found."));
        if (!"ADMIN".equalsIgnoreCase(role) && !b.getCustomerId().equals(requesterId)) {
            throw new ApiException(403, "You are not authorized to perform this action.");
        }
        return BookingDto.fromEntity(b);
    }

    public List<BookingDto> getAllBookings() {
        return bookingRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(BookingDto::fromEntity)
                .toList();
    }

    public List<BookingDto> getBookingsByVehicle(Long vehicleId) {
        return bookingRepository.findByVehicleIdOrderByPickupDateTimeDesc(vehicleId)
                .stream()
                .map(BookingDto::fromEntity)
                .toList();
    }

    public List<BookingDto> getBookingsByCustomerForAdmin(Long customerId) {
        return bookingRepository.findByCustomerIdOrderByCreatedAtDesc(customerId)
                .stream()
                .map(BookingDto::fromEntity)
                .toList();
    }

    @Transactional
    public BookingDto cancelBooking(Long id, Long requesterId, String role) {
        Booking b = bookingRepository.findById(id)
                .orElseThrow(() -> new ApiException(404, "Booking not found."));

        boolean isAdmin = "ADMIN".equalsIgnoreCase(role);
        if (!isAdmin && !b.getCustomerId().equals(requesterId)) {
            throw new ApiException(403, "You are not authorized to perform this action.");
        }

        if (b.getBookingStatus() != Booking.BookingStatus.PENDING
                && b.getBookingStatus() != Booking.BookingStatus.CONFIRMED) {
            throw new ApiException(400, "Only pending or confirmed bookings can be cancelled.");
        }

        b.setBookingStatus(Booking.BookingStatus.CANCELLED);
        Booking saved = bookingRepository.save(b);
        syncVehicleAvailability(b.getVehicleId());

        sendCustomerNotification(
                b.getCustomerId(),
                "Booking Cancelled",
                "Booking " + b.getBookingReference() + " for " + b.getVehicleName() + " has been cancelled.",
                "BOOKING_CANCELLED"
        );
        sendAdminNotification(
                "Booking Cancelled",
                "Booking " + b.getBookingReference() + " (" + b.getVehicleName() + ") was cancelled.",
                "BOOKING_CANCELLED"
        );

        return BookingDto.fromEntity(saved);
    }

    @Transactional
    public BookingDto updateBookingStatus(Long id, BookingStatusUpdateRequest request) {
        Booking b = bookingRepository.findById(id)
                .orElseThrow(() -> new ApiException(404, "Booking not found."));

        if (request.getStatus() == null || request.getStatus().isBlank()) {
            throw new ApiException(400, "Target booking status is required.");
        }

        Booking.BookingStatus target;
        try {
            target = Booking.BookingStatus.valueOf(request.getStatus().trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ApiException(400, "Invalid booking status: " + request.getStatus());
        }

        validateTransition(b.getBookingStatus(), target);

        if (target == Booking.BookingStatus.CONFIRMED) {
            // Re-verify no maintenance or confirmed/active booking conflict before confirming
            if (hasMaintenanceOverlap(b.getVehicleId(), b.getPickupDateTime().toLocalDate(), b.getReturnDateTime().toLocalDate())) {
                throw new ApiException(409, "Cannot confirm booking because vehicle has scheduled maintenance.");
            }
            List<Booking> conflicts = bookingRepository.findOverlappingBookings(
                    b.getVehicleId(), b.getPickupDateTime(), b.getReturnDateTime(),
                    List.of(Booking.BookingStatus.CONFIRMED, Booking.BookingStatus.ACTIVE)
            ).stream().filter(other -> !other.getBookingId().equals(b.getBookingId())).toList();
            if (!conflicts.isEmpty()) {
                throw new ApiException(409, "Vehicle is already confirmed or active for overlapping dates.");
            }
        }

        if (target == Booking.BookingStatus.ACTIVE) {
            b.setActualPickupTime(request.getActualPickupTime() != null ? request.getActualPickupTime() : LocalDateTime.now());
            if (request.getPickupCondition() != null) {
                b.setPickupCondition(request.getPickupCondition().trim());
            }
        }

        if (target == Booking.BookingStatus.COMPLETED) {
            LocalDateTime actualReturn = request.getActualReturnTime() != null ? request.getActualReturnTime() : LocalDateTime.now();
            b.setActualReturnTime(actualReturn);
            if (request.getReturnCondition() != null) {
                b.setReturnCondition(request.getReturnCondition().trim());
            }
            if (request.getAdditionalCharges() != null && request.getAdditionalCharges().compareTo(BigDecimal.ZERO) > 0) {
                b.setAdditionalCharges(request.getAdditionalCharges());
                b.setTotalAmount(b.getDailyPrice()
                        .multiply(BigDecimal.valueOf(b.getRentalDays()))
                        .add(request.getAdditionalCharges()));
            }
            if (request.getUpdatedMileage() != null) {
                updateVehicleMileage(b.getVehicleId(), request.getUpdatedMileage());
            }
        }

        if (request.getAdminRemarks() != null) {
            b.setAdminRemarks(request.getAdminRemarks().trim());
        }

        b.setBookingStatus(target);
        Booking saved = bookingRepository.save(b);
        syncVehicleAvailability(b.getVehicleId());

        notifyStatusChange(saved);
        return BookingDto.fromEntity(saved);
    }

    public Map<String, Object> checkAvailability(Long vehicleId, LocalDateTime pickupDateTime, LocalDateTime returnDateTime) {
        if (!returnDateTime.isAfter(pickupDateTime)) {
            throw new ApiException(400, "Return date must be after pickup date.");
        }
        Map<String, Object> vehicle = fetchVehicle(vehicleId);
        String status = String.valueOf(vehicle.get("availabilityStatus"));
        boolean available = !"INACTIVE".equalsIgnoreCase(status) && !"MAINTENANCE".equalsIgnoreCase(status);
        String reason = null;

        if (!available) {
            reason = "MAINTENANCE".equalsIgnoreCase(status)
                    ? "Vehicle is currently under maintenance."
                    : "Vehicle is currently inactive.";
        } else if (hasMaintenanceOverlap(vehicleId, pickupDateTime.toLocalDate(), returnDateTime.toLocalDate())) {
            available = false;
            reason = "Vehicle is scheduled for maintenance during these dates.";
        } else if (!bookingRepository.findOverlappingBookings(vehicleId, pickupDateTime, returnDateTime, BLOCKING_STATUSES).isEmpty()) {
            available = false;
            reason = "Vehicle is not available for the selected dates.";
        }

        long minutes = Duration.between(pickupDateTime, returnDateTime).toMinutes();
        int rentalDays = (int) Math.max(1, Math.ceil(minutes / 1440.0));
        BigDecimal dailyPrice = new BigDecimal(String.valueOf(vehicle.get("dailyPrice")));
        BigDecimal totalCost = dailyPrice.multiply(BigDecimal.valueOf(rentalDays));

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("vehicleId", vehicleId);
        response.put("available", available);
        response.put("reason", reason);
        response.put("rentalDays", rentalDays);
        response.put("dailyPrice", dailyPrice);
        response.put("totalAmount", totalCost);
        return response;
    }

    public List<Long> getUnavailableVehicleIds(LocalDateTime pickupDateTime, LocalDateTime returnDateTime) {
        return bookingRepository.findUnavailableVehicleIds(pickupDateTime, returnDateTime, BLOCKING_STATUSES);
    }

    public boolean vehicleHasBookings(Long vehicleId) {
        return bookingRepository.existsByVehicleId(vehicleId);
    }

    public boolean vehicleHasBlockingBookings(Long vehicleId) {
        return bookingRepository.countByVehicleIdAndBookingStatusIn(
                vehicleId, List.of(Booking.BookingStatus.CONFIRMED, Booking.BookingStatus.ACTIVE)) > 0;
    }

    public void syncVehicleAvailability(Long vehicleId) {
        try {
            Map<String, Object> vehicle = fetchVehicle(vehicleId);
            String currentStatus = String.valueOf(vehicle.get("availabilityStatus"));
            if ("INACTIVE".equalsIgnoreCase(currentStatus)) {
                return;
            }

            if (hasActiveMaintenance(vehicleId)) {
                updateVehicleStatus(vehicleId, "MAINTENANCE");
                return;
            }

            long activeCount = bookingRepository.countByVehicleIdAndBookingStatusIn(
                    vehicleId, List.of(Booking.BookingStatus.ACTIVE));
            if (activeCount > 0) {
                updateVehicleStatus(vehicleId, "RENTED");
                return;
            }

            long confirmedCount = bookingRepository.countByVehicleIdAndBookingStatusIn(
                    vehicleId, List.of(Booking.BookingStatus.CONFIRMED));
            if (confirmedCount > 0) {
                updateVehicleStatus(vehicleId, "BOOKED");
                return;
            }

            updateVehicleStatus(vehicleId, "AVAILABLE");
        } catch (Exception ignored) {
        }
    }

    public Map<String, Object> getCustomerDashboard(Long customerId) {
        List<Booking> bookings = bookingRepository.findByCustomerIdOrderByCreatedAtDesc(customerId);
        long total = bookings.size();
        long upcoming = bookings.stream().filter(b ->
                b.getBookingStatus() == Booking.BookingStatus.PENDING
                        || b.getBookingStatus() == Booking.BookingStatus.CONFIRMED).count();
        long active = bookings.stream().filter(b -> b.getBookingStatus() == Booking.BookingStatus.ACTIVE).count();
        long completed = bookings.stream().filter(b -> b.getBookingStatus() == Booking.BookingStatus.COMPLETED).count();

        List<BookingDto> activeList = bookings.stream()
                .filter(b -> b.getBookingStatus() == Booking.BookingStatus.ACTIVE)
                .map(BookingDto::fromEntity)
                .toList();
        List<BookingDto> upcomingList = bookings.stream()
                .filter(b -> b.getBookingStatus() == Booking.BookingStatus.PENDING
                        || b.getBookingStatus() == Booking.BookingStatus.CONFIRMED)
                .map(BookingDto::fromEntity)
                .toList();
        List<BookingDto> recentHistory = bookings.stream()
                .limit(5)
                .map(BookingDto::fromEntity)
                .toList();

        Map<String, Object> dashboard = new LinkedHashMap<>();
        dashboard.put("totalBookings", total);
        dashboard.put("upcomingBookings", upcoming);
        dashboard.put("activeRentals", active);
        dashboard.put("completedRentals", completed);
        dashboard.put("activeList", activeList);
        dashboard.put("upcomingList", upcomingList);
        dashboard.put("recentHistory", recentHistory);
        return dashboard;
    }

    public Map<String, Object> getAdminDashboardStatistics() {
        List<Booking> allBookings = bookingRepository.findAllByOrderByCreatedAtDesc();

        Map<String, Object> fleetStats = fetchMap("http://VEHICLE-SERVICE/api/vehicles/internal/statistics");
        Map<String, Object> customerCountMap = fetchMap("http://USER-SERVICE/api/users/internal/customer-count");
        Map<String, Object> maintenanceStats = fetchMap("http://MAINTENANCE-SERVICE/api/maintenance/internal/statistics");

        long totalBookings = allBookings.size();
        long pendingBookings = allBookings.stream().filter(b -> b.getBookingStatus() == Booking.BookingStatus.PENDING).count();
        long confirmedBookings = allBookings.stream().filter(b -> b.getBookingStatus() == Booking.BookingStatus.CONFIRMED).count();
        long activeRentals = allBookings.stream().filter(b -> b.getBookingStatus() == Booking.BookingStatus.ACTIVE).count();
        long completedRentals = allBookings.stream().filter(b -> b.getBookingStatus() == Booking.BookingStatus.COMPLETED).count();
        long cancelledBookings = allBookings.stream().filter(b -> b.getBookingStatus() == Booking.BookingStatus.CANCELLED).count();
        long rejectedBookings = allBookings.stream().filter(b -> b.getBookingStatus() == Booking.BookingStatus.REJECTED).count();

        BigDecimal totalRevenue = allBookings.stream()
                .filter(b -> b.getBookingStatus() == Booking.BookingStatus.COMPLETED
                        || b.getBookingStatus() == Booking.BookingStatus.ACTIVE
                        || b.getBookingStatus() == Booking.BookingStatus.CONFIRMED)
                .map(Booking::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Long> statusDistribution = new LinkedHashMap<>();
        statusDistribution.put("PENDING", pendingBookings);
        statusDistribution.put("CONFIRMED", confirmedBookings);
        statusDistribution.put("ACTIVE", activeRentals);
        statusDistribution.put("COMPLETED", completedRentals);
        statusDistribution.put("CANCELLED", cancelledBookings);
        statusDistribution.put("REJECTED", rejectedBookings);

        // Booking trends grouped by month (YYYY-MM) from real DB records
        Map<String, Long> monthlyTrends = new TreeMap<>();
        DateTimeFormatter monthFmt = DateTimeFormatter.ofPattern("yyyy-MM");
        for (Booking b : allBookings) {
            String key = b.getCreatedAt().format(monthFmt);
            monthlyTrends.merge(key, 1L, Long::sum);
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalVehicles", fleetStats.getOrDefault("totalVehicles", 0));
        result.put("availableVehicles", fleetStats.getOrDefault("availableVehicles", 0));
        result.put("bookedVehicles", fleetStats.getOrDefault("bookedVehicles", 0));
        result.put("rentedVehicles", fleetStats.getOrDefault("rentedVehicles", 0));
        result.put("maintenanceVehicles", fleetStats.getOrDefault("maintenanceVehicles", 0));
        result.put("categoryDistribution", fleetStats.getOrDefault("categoryDistribution", Map.of()));
        result.put("totalCustomers", customerCountMap.getOrDefault("count", 0));
        result.put("totalBookings", totalBookings);
        result.put("pendingBookings", pendingBookings);
        result.put("activeRentals", activeRentals);
        result.put("completedRentals", completedRentals);
        result.put("totalRevenue", totalRevenue);
        result.put("bookingStatusDistribution", statusDistribution);
        result.put("bookingTrends", monthlyTrends);
        result.put("maintenanceSummary", maintenanceStats);
        result.put("recentBookings", allBookings.stream().limit(6).map(BookingDto::fromEntity).toList());
        return result;
    }

    private void validateTransition(Booking.BookingStatus current, Booking.BookingStatus target) {
        if (current == target) {
            throw new ApiException(400, "Booking is already in status " + target + ".");
        }
        boolean valid = switch (current) {
            case PENDING -> target == Booking.BookingStatus.CONFIRMED
                    || target == Booking.BookingStatus.REJECTED
                    || target == Booking.BookingStatus.CANCELLED;
            case CONFIRMED -> target == Booking.BookingStatus.ACTIVE
                    || target == Booking.BookingStatus.CANCELLED;
            case ACTIVE -> target == Booking.BookingStatus.COMPLETED;
            case REJECTED, CANCELLED, COMPLETED -> false;
        };
        if (!valid) {
            throw new ApiException(400, "Invalid booking status transition from " + current + " to " + target + ".");
        }
    }

    private void notifyStatusChange(Booking b) {
        switch (b.getBookingStatus()) {
            case CONFIRMED -> sendCustomerNotification(b.getCustomerId(), "Booking Confirmed",
                    "Your booking " + b.getBookingReference() + " for " + b.getVehicleName() + " has been confirmed.", "BOOKING_CONFIRMED");
            case REJECTED -> sendCustomerNotification(b.getCustomerId(), "Booking Rejected",
                    "Your booking " + b.getBookingReference() + " for " + b.getVehicleName() + " was rejected.", "BOOKING_REJECTED");
            case ACTIVE -> sendCustomerNotification(b.getCustomerId(), "Rental Started",
                    "You have picked up " + b.getVehicleName() + " (" + b.getBookingReference() + "). Have a safe journey!", "RENTAL_STARTED");
            case COMPLETED -> {
                sendCustomerNotification(b.getCustomerId(), "Vehicle Return Completed",
                        "Your rental " + b.getBookingReference() + " for " + b.getVehicleName() + " is completed. Thank you for choosing DriveEase!", "RENTAL_COMPLETED");
                sendAdminNotification("Vehicle Returned",
                        b.getVehicleName() + " returned for booking " + b.getBookingReference() + ".", "VEHICLE_RETURNED");
            }
            case CANCELLED -> sendCustomerNotification(b.getCustomerId(), "Booking Cancelled",
                    "Booking " + b.getBookingReference() + " has been cancelled.", "BOOKING_CANCELLED");
            default -> {}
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
        } catch (HttpClientErrorException.NotFound ex) {
            throw new ApiException(404, "Vehicle not found.");
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ApiException(503, "Unable to connect to Vehicle Service.");
        }
    }

    private Map<String, Object> fetchUser(Long userId) {
        try {
            Map<String, Object> user = restTemplate.exchange(
                    "http://USER-SERVICE/api/users/internal/" + userId,
                    HttpMethod.GET, null, new ParameterizedTypeReference<Map<String, Object>>() {}
            ).getBody();
            if (user == null) {
                throw new ApiException(404, "Customer account not found.");
            }
            return user;
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new ApiException(503, "Unable to connect to User Service.");
        }
    }

    private boolean hasMaintenanceOverlap(Long vehicleId, LocalDate startDate, LocalDate endDate) {
        try {
            Map<String, Boolean> res = restTemplate.exchange(
                    "http://MAINTENANCE-SERVICE/api/maintenance/internal/check-overlap?vehicleId="
                            + vehicleId + "&startDate=" + startDate + "&endDate=" + endDate,
                    HttpMethod.GET, null, new ParameterizedTypeReference<Map<String, Boolean>>() {}
            ).getBody();
            return res != null && Boolean.TRUE.equals(res.get("overlap"));
        } catch (Exception ex) {
            return false;
        }
    }

    private boolean hasActiveMaintenance(Long vehicleId) {
        try {
            Map<String, Boolean> res = restTemplate.exchange(
                    "http://MAINTENANCE-SERVICE/api/maintenance/internal/vehicle/" + vehicleId + "/active",
                    HttpMethod.GET, null, new ParameterizedTypeReference<Map<String, Boolean>>() {}
            ).getBody();
            return res != null && Boolean.TRUE.equals(res.get("active"));
        } catch (Exception ex) {
            return false;
        }
    }

    private void updateVehicleStatus(Long vehicleId, String status) {
        try {
            restTemplate.exchange(
                    "http://VEHICLE-SERVICE/api/vehicles/internal/" + vehicleId + "/status",
                    HttpMethod.PUT, new HttpEntity<>(Map.of("status", status)), Void.class
            );
        } catch (Exception ignored) {
        }
    }

    private void updateVehicleMileage(Long vehicleId, Integer mileage) {
        try {
            restTemplate.exchange(
                    "http://VEHICLE-SERVICE/api/vehicles/internal/" + vehicleId + "/mileage",
                    HttpMethod.PUT, new HttpEntity<>(Map.of("mileage", mileage)), Void.class
            );
        } catch (Exception ignored) {
        }
    }

    private void sendCustomerNotification(Long userId, String title, String message, String type) {
        try {
            restTemplate.postForObject(
                    "http://USER-SERVICE/api/notifications/internal",
                    Map.of("userId", userId, "title", title, "message", message, "notificationType", type),
                    Void.class
            );
        } catch (Exception ignored) {
        }
    }

    private void sendAdminNotification(String title, String message, String type) {
        try {
            restTemplate.postForObject(
                    "http://USER-SERVICE/api/notifications/internal/admins",
                    Map.of("title", title, "message", message, "notificationType", type),
                    Void.class
            );
        } catch (Exception ignored) {
        }
    }

    private Map<String, Object> fetchMap(String url) {
        try {
            Map<String, Object> map = restTemplate.exchange(
                    url, HttpMethod.GET, null, new ParameterizedTypeReference<Map<String, Object>>() {}
            ).getBody();
            return map != null ? map : Map.of();
        } catch (Exception ex) {
            return Map.of();
        }
    }

    private String generateReference() {
        String datePart = LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE);
        String randomPart = UUID.randomUUID().toString().substring(0, 6).toUpperCase();
        return "DE-" + datePart + "-" + randomPart;
    }
}
