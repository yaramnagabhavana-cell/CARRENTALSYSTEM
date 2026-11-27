package com.driveease.booking.dto;

import com.driveease.booking.entity.Booking;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class BookingDto {
    private Long bookingId;
    private String bookingReference;
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private Long vehicleId;
    private String vehicleName;
    private String vehicleBrand;
    private String vehicleModel;
    private String vehicleRegistrationNumber;
    private LocalDateTime pickupDateTime;
    private LocalDateTime returnDateTime;
    private String pickupLocation;
    private String dropoffLocation;
    private Integer rentalDays;
    private BigDecimal dailyPrice;
    private BigDecimal totalAmount;
    private BigDecimal additionalCharges;
    private String bookingStatus;
    private LocalDateTime actualPickupTime;
    private LocalDateTime actualReturnTime;
    private String pickupCondition;
    private String returnCondition;
    private String adminRemarks;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static BookingDto fromEntity(Booking b) {
        BookingDto dto = new BookingDto();
        dto.setBookingId(b.getBookingId());
        dto.setBookingReference(b.getBookingReference());
        dto.setCustomerId(b.getCustomerId());
        dto.setCustomerName(b.getCustomerName());
        dto.setCustomerEmail(b.getCustomerEmail());
        dto.setVehicleId(b.getVehicleId());
        dto.setVehicleName(b.getVehicleName());
        dto.setVehicleBrand(b.getVehicleBrand());
        dto.setVehicleModel(b.getVehicleModel());
        dto.setVehicleRegistrationNumber(b.getVehicleRegistrationNumber());
        dto.setPickupDateTime(b.getPickupDateTime());
        dto.setReturnDateTime(b.getReturnDateTime());
        dto.setPickupLocation(b.getPickupLocation());
        dto.setDropoffLocation(b.getDropoffLocation());
        dto.setRentalDays(b.getRentalDays());
        dto.setDailyPrice(b.getDailyPrice());
        dto.setTotalAmount(b.getTotalAmount());
        dto.setAdditionalCharges(b.getAdditionalCharges());
        dto.setBookingStatus(b.getBookingStatus().name());
        dto.setActualPickupTime(b.getActualPickupTime());
        dto.setActualReturnTime(b.getActualReturnTime());
        dto.setPickupCondition(b.getPickupCondition());
        dto.setReturnCondition(b.getReturnCondition());
        dto.setAdminRemarks(b.getAdminRemarks());
        dto.setCreatedAt(b.getCreatedAt());
        dto.setUpdatedAt(b.getUpdatedAt());
        return dto;
    }

    public Long getBookingId() { return bookingId; }
    public void setBookingId(Long bookingId) { this.bookingId = bookingId; }
    public String getBookingReference() { return bookingReference; }
    public void setBookingReference(String bookingReference) { this.bookingReference = bookingReference; }
    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getCustomerEmail() { return customerEmail; }
    public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }
    public Long getVehicleId() { return vehicleId; }
    public void setVehicleId(Long vehicleId) { this.vehicleId = vehicleId; }
    public String getVehicleName() { return vehicleName; }
    public void setVehicleName(String vehicleName) { this.vehicleName = vehicleName; }
    public String getVehicleBrand() { return vehicleBrand; }
    public void setVehicleBrand(String vehicleBrand) { this.vehicleBrand = vehicleBrand; }
    public String getVehicleModel() { return vehicleModel; }
    public void setVehicleModel(String vehicleModel) { this.vehicleModel = vehicleModel; }
    public String getVehicleRegistrationNumber() { return vehicleRegistrationNumber; }
    public void setVehicleRegistrationNumber(String vehicleRegistrationNumber) { this.vehicleRegistrationNumber = vehicleRegistrationNumber; }
    public LocalDateTime getPickupDateTime() { return pickupDateTime; }
    public void setPickupDateTime(LocalDateTime pickupDateTime) { this.pickupDateTime = pickupDateTime; }
    public LocalDateTime getReturnDateTime() { return returnDateTime; }
    public void setReturnDateTime(LocalDateTime returnDateTime) { this.returnDateTime = returnDateTime; }
    public String getPickupLocation() { return pickupLocation; }
    public void setPickupLocation(String pickupLocation) { this.pickupLocation = pickupLocation; }
    public String getDropoffLocation() { return dropoffLocation; }
    public void setDropoffLocation(String dropoffLocation) { this.dropoffLocation = dropoffLocation; }
    public Integer getRentalDays() { return rentalDays; }
    public void setRentalDays(Integer rentalDays) { this.rentalDays = rentalDays; }
    public BigDecimal getDailyPrice() { return dailyPrice; }
    public void setDailyPrice(BigDecimal dailyPrice) { this.dailyPrice = dailyPrice; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }
    public BigDecimal getAdditionalCharges() { return additionalCharges; }
    public void setAdditionalCharges(BigDecimal additionalCharges) { this.additionalCharges = additionalCharges; }
    public String getBookingStatus() { return bookingStatus; }
    public void setBookingStatus(String bookingStatus) { this.bookingStatus = bookingStatus; }
    public LocalDateTime getActualPickupTime() { return actualPickupTime; }
    public void setActualPickupTime(LocalDateTime actualPickupTime) { this.actualPickupTime = actualPickupTime; }
    public LocalDateTime getActualReturnTime() { return actualReturnTime; }
    public void setActualReturnTime(LocalDateTime actualReturnTime) { this.actualReturnTime = actualReturnTime; }
    public String getPickupCondition() { return pickupCondition; }
    public void setPickupCondition(String pickupCondition) { this.pickupCondition = pickupCondition; }
    public String getReturnCondition() { return returnCondition; }
    public void setReturnCondition(String returnCondition) { this.returnCondition = returnCondition; }
    public String getAdminRemarks() { return adminRemarks; }
    public void setAdminRemarks(String adminRemarks) { this.adminRemarks = adminRemarks; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
