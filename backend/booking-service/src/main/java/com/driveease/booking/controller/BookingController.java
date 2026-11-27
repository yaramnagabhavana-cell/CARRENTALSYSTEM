package com.driveease.booking.controller;

import com.driveease.booking.dto.BookingDto;
import com.driveease.booking.dto.BookingStatusUpdateRequest;
import com.driveease.booking.dto.CreateBookingRequest;
import com.driveease.booking.security.UserPrincipal;
import com.driveease.booking.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<BookingDto> createBooking(@AuthenticationPrincipal UserPrincipal principal,
                                                    @Valid @RequestBody CreateBookingRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(bookingService.createBooking(principal.getUserId(), request));
    }

    @GetMapping("/my-bookings")
    public ResponseEntity<List<BookingDto>> getMyBookings(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(bookingService.getMyBookings(principal.getUserId()));
    }

    @GetMapping("/customer-dashboard")
    public ResponseEntity<Map<String, Object>> getCustomerDashboard(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(bookingService.getCustomerDashboard(principal.getUserId()));
    }

    @GetMapping("/check-availability")
    public ResponseEntity<Map<String, Object>> checkAvailability(@RequestParam Long vehicleId,
                                                                 @RequestParam String pickupDateTime,
                                                                 @RequestParam String returnDateTime) {
        return ResponseEntity.ok(bookingService.checkAvailability(
                vehicleId,
                LocalDateTime.parse(pickupDateTime),
                LocalDateTime.parse(returnDateTime)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BookingDto> getBookingById(@PathVariable Long id,
                                                     @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(bookingService.getBookingById(id, principal.getUserId(), principal.getRole()));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<BookingDto>> getAllBookings() {
        return ResponseEntity.ok(bookingService.getAllBookings());
    }

    @GetMapping("/vehicle/{vehicleId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<BookingDto>> getByVehicle(@PathVariable Long vehicleId) {
        return ResponseEntity.ok(bookingService.getBookingsByVehicle(vehicleId));
    }

    @PutMapping("/{id}/cancel")
    public ResponseEntity<BookingDto> cancelBooking(@PathVariable Long id,
                                                    @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(bookingService.cancelBooking(id, principal.getUserId(), principal.getRole()));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BookingDto> updateStatus(@PathVariable Long id,
                                                   @RequestBody BookingStatusUpdateRequest request) {
        return ResponseEntity.ok(bookingService.updateBookingStatus(id, request));
    }

    @GetMapping("/internal/unavailable-vehicles")
    public ResponseEntity<List<Long>> getUnavailableVehicles(@RequestParam String pickupDateTime,
                                                             @RequestParam String returnDateTime) {
        return ResponseEntity.ok(bookingService.getUnavailableVehicleIds(
                LocalDateTime.parse(pickupDateTime),
                LocalDateTime.parse(returnDateTime)));
    }

    @GetMapping("/internal/vehicle/{vehicleId}/exists")
    public ResponseEntity<Map<String, Boolean>> vehicleHasBookings(@PathVariable Long vehicleId) {
        return ResponseEntity.ok(Map.of("exists", bookingService.vehicleHasBookings(vehicleId)));
    }

    @GetMapping("/internal/vehicle/{vehicleId}/history")
    public ResponseEntity<List<BookingDto>> getVehicleHistoryInternal(@PathVariable Long vehicleId) {
        return ResponseEntity.ok(bookingService.getBookingsByVehicle(vehicleId));
    }

    @PostMapping("/internal/vehicle/{vehicleId}/sync")
    public ResponseEntity<Void> syncVehicleAvailability(@PathVariable Long vehicleId) {
        bookingService.syncVehicleAvailability(vehicleId);
        return ResponseEntity.ok().build();
    }
}
