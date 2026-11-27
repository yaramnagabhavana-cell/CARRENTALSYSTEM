package com.driveease.booking.repository;

import com.driveease.booking.entity.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    List<Booking> findByVehicleIdOrderByPickupDateTimeDesc(Long vehicleId);
    List<Booking> findAllByOrderByCreatedAtDesc();
    boolean existsByVehicleId(Long vehicleId);
    long countByVehicleIdAndBookingStatusIn(Long vehicleId, List<Booking.BookingStatus> statuses);

    @Query("""
            SELECT b FROM Booking b
            WHERE b.vehicleId = :vehicleId
              AND b.bookingStatus IN :blockingStatuses
              AND b.pickupDateTime < :returnDateTime
              AND b.returnDateTime > :pickupDateTime
            """)
    List<Booking> findOverlappingBookings(
            @Param("vehicleId") Long vehicleId,
            @Param("pickupDateTime") LocalDateTime pickupDateTime,
            @Param("returnDateTime") LocalDateTime returnDateTime,
            @Param("blockingStatuses") List<Booking.BookingStatus> blockingStatuses);

    @Query("""
            SELECT DISTINCT b.vehicleId FROM Booking b
            WHERE b.bookingStatus IN :blockingStatuses
              AND b.pickupDateTime < :returnDateTime
              AND b.returnDateTime > :pickupDateTime
            """)
    List<Long> findUnavailableVehicleIds(
            @Param("pickupDateTime") LocalDateTime pickupDateTime,
            @Param("returnDateTime") LocalDateTime returnDateTime,
            @Param("blockingStatuses") List<Booking.BookingStatus> blockingStatuses);
}
