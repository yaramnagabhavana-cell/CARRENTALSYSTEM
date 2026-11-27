package com.driveease.booking.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "vehicle_locks")
public class VehicleLock {
    @Id
    @Column(name = "vehicle_id")
    private Long vehicleId;

    public VehicleLock() {}

    public VehicleLock(Long vehicleId) {
        this.vehicleId = vehicleId;
    }

    public Long getVehicleId() { return vehicleId; }
    public void setVehicleId(Long vehicleId) { this.vehicleId = vehicleId; }
}
