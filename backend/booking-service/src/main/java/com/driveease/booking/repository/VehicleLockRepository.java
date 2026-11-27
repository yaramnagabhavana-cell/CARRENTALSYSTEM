package com.driveease.booking.repository;

import com.driveease.booking.entity.VehicleLock;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface VehicleLockRepository extends JpaRepository<VehicleLock, Long> {

    @Modifying
    @Query(value = "INSERT IGNORE INTO vehicle_locks (vehicle_id) VALUES (:vehicleId)", nativeQuery = true)
    void ensureLockRow(@Param("vehicleId") Long vehicleId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT v FROM VehicleLock v WHERE v.vehicleId = :vehicleId")
    Optional<VehicleLock> lockByVehicleId(@Param("vehicleId") Long vehicleId);
}
