package com.driveease.maintenance.repository;

import com.driveease.maintenance.entity.MaintenanceRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface MaintenanceRepository extends JpaRepository<MaintenanceRecord, Long> {

    List<MaintenanceRecord> findAllByOrderByCreatedAtDesc();
    List<MaintenanceRecord> findByVehicleIdOrderByStartDateDesc(Long vehicleId);
    boolean existsByVehicleId(Long vehicleId);
    long countByVehicleIdAndMaintenanceStatus(Long vehicleId, MaintenanceRecord.MaintenanceStatus status);

    @Query("""
            SELECT m FROM MaintenanceRecord m
            WHERE m.vehicleId = :vehicleId
              AND m.maintenanceStatus IN :blockingStatuses
              AND m.startDate <= :endDate
              AND COALESCE(m.actualCompletionDate, m.expectedCompletionDate) >= :startDate
            """)
    List<MaintenanceRecord> findOverlappingMaintenance(
            @Param("vehicleId") Long vehicleId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("blockingStatuses") List<MaintenanceRecord.MaintenanceStatus> blockingStatuses);

    @Query("""
            SELECT DISTINCT m.vehicleId FROM MaintenanceRecord m
            WHERE m.maintenanceStatus IN :blockingStatuses
              AND m.startDate <= :endDate
              AND COALESCE(m.actualCompletionDate, m.expectedCompletionDate) >= :startDate
            """)
    List<Long> findUnavailableVehicleIds(
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("blockingStatuses") List<MaintenanceRecord.MaintenanceStatus> blockingStatuses);
}
