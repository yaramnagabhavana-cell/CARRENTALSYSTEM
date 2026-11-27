package com.driveease.vehicle.repository;

import com.driveease.vehicle.entity.VehicleCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface VehicleCategoryRepository extends JpaRepository<VehicleCategory, Long> {
    boolean existsByNameIgnoreCase(String name);
    Optional<VehicleCategory> findByNameIgnoreCase(String name);
}
