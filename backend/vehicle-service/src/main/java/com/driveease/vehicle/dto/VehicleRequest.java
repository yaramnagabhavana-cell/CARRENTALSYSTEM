package com.driveease.vehicle.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public class VehicleRequest {
    @NotBlank(message = "Vehicle name is required")
    private String vehicleName;

    @NotBlank(message = "Brand is required")
    private String brand;

    @NotBlank(message = "Model is required")
    private String model;

    @NotBlank(message = "Registration number is required")
    private String registrationNumber;

    @NotBlank(message = "Category is required")
    private String category;

    @NotBlank(message = "Fuel type is required")
    private String fuelType;

    @NotBlank(message = "Transmission is required")
    private String transmission;

    @NotNull(message = "Seating capacity is required")
    @Min(value = 2, message = "Seating capacity must be at least 2")
    @Max(value = 20, message = "Seating capacity must be at most 20")
    private Integer seatingCapacity;

    @NotNull(message = "Manufacturing year is required")
    @Min(value = 1995, message = "Manufacturing year must be 1995 or later")
    @Max(value = 2030, message = "Manufacturing year is invalid")
    private Integer manufacturingYear;

    @NotBlank(message = "Color is required")
    private String color;

    @NotNull(message = "Daily rental price is required")
    @DecimalMin(value = "1.0", message = "Daily rental price must be greater than 0")
    private BigDecimal dailyPrice;

    private String description;
    private String imageUrl;
    private String availabilityStatus;

    @Min(value = 0, message = "Mileage cannot be negative")
    private Integer currentMileage = 0;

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
}
