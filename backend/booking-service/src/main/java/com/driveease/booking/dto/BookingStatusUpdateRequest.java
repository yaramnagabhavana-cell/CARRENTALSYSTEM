package com.driveease.booking.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class BookingStatusUpdateRequest {
    private String status;
    private LocalDateTime actualPickupTime;
    private LocalDateTime actualReturnTime;
    private String pickupCondition;
    private String returnCondition;
    private String adminRemarks;
    private BigDecimal additionalCharges;
    private Integer updatedMileage;

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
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
    public BigDecimal getAdditionalCharges() { return additionalCharges; }
    public void setAdditionalCharges(BigDecimal additionalCharges) { this.additionalCharges = additionalCharges; }
    public Integer getUpdatedMileage() { return updatedMileage; }
    public void setUpdatedMileage(Integer updatedMileage) { this.updatedMileage = updatedMileage; }
}
