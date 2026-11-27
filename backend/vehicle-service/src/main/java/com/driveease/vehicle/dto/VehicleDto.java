package com.driveease.vehicle.dto;

import com.driveease.vehicle.entity.Vehicle;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class VehicleDto {
    private Long vehicleId;
    private String vehicleName;
    private String brand;
    private String model;
    private String registrationNumber;
    private String category;
    private String fuelType;
    private String transmission;
    private Integer seatingCapacity;
    private Integer manufacturingYear;
    private String color;
    private BigDecimal dailyPrice;
    private String description;
    private String imageUrl;
    private String availabilityStatus;
    private Integer currentMileage;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static VehicleDto fromEntity(Vehicle v) {
        VehicleDto dto = new VehicleDto();
        dto.setVehicleId(v.getVehicleId());
        dto.setVehicleName(v.getVehicleName());
        dto.setBrand(v.getBrand());
        dto.setModel(v.getModel());
        dto.setRegistrationNumber(v.getRegistrationNumber());
        dto.setCategory(v.getCategory());
        dto.setFuelType(v.getFuelType());
        dto.setTransmission(v.getTransmission());
        dto.setSeatingCapacity(v.getSeatingCapacity());
        dto.setManufacturingYear(v.getManufacturingYear());
        dto.setColor(v.getColor());
        dto.setDailyPrice(v.getDailyPrice());
        dto.setDescription(v.getDescription());
        dto.setImageUrl(v.getImageUrl());
        dto.setAvailabilityStatus(v.getAvailabilityStatus().name());
        dto.setCurrentMileage(v.getCurrentMileage());
        dto.setCreatedAt(v.getCreatedAt());
        dto.setUpdatedAt(v.getUpdatedAt());
        return dto;
    }

    public Long getVehicleId() { return vehicleId; }
    public void setVehicleId(Long vehicleId) { this.vehicleId = vehicleId; }
    public String getVehicleName() { return vehicleName; }
    public void setVehicleName(String vehicleName) { this.vehicleName = vehicleName; }
    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }
    public String getModel() { return model; }
    public void setModel(String model) { this.model = model; }
    public String getRegistrationNumber() { return registrationNumber; }
    public void setRegistrationNumber(String registrationNumber) { this.registrationNumber = registrationNumber; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getFuelType() { return fuelType; }
    public void setFuelType(String fuelType) { this.fuelType = fuelType; }
    public String getTransmission() { return transmission; }
    public void setTransmission(String transmission) { this.transmission = transmission; }
    public Integer getSeatingCapacity() { return seatingCapacity; }
    public void setSeatingCapacity(Integer seatingCapacity) { this.seatingCapacity = seatingCapacity; }
    public Integer getManufacturingYear() { return manufacturingYear; }
    public void setManufacturingYear(Integer manufacturingYear) { this.manufacturingYear = manufacturingYear; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public BigDecimal getDailyPrice() { return dailyPrice; }
    public void setDailyPrice(BigDecimal dailyPrice) { this.dailyPrice = dailyPrice; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
    public String getAvailabilityStatus() { return availabilityStatus; }
    public void setAvailabilityStatus(String availabilityStatus) { this.availabilityStatus = availabilityStatus; }
    public Integer getCurrentMileage() { return currentMileage; }
    public void setCurrentMileage(Integer currentMileage) { this.currentMileage = currentMileage; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
