package com.driveease.vehicle.config;

import com.driveease.vehicle.entity.Vehicle;
import com.driveease.vehicle.entity.VehicleCategory;
import com.driveease.vehicle.repository.VehicleCategoryRepository;
import com.driveease.vehicle.repository.VehicleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final VehicleCategoryRepository categoryRepository;
    private final VehicleRepository vehicleRepository;

    public DataSeeder(VehicleCategoryRepository categoryRepository, VehicleRepository vehicleRepository) {
        this.categoryRepository = categoryRepository;
        this.vehicleRepository = vehicleRepository;
    }

    @Override
    public void run(String... args) {
        if (categoryRepository.count() == 0) {
            seedCategories();
        }
        if (vehicleRepository.count() == 0) {
            seedVehicles();
        }
    }

    private void seedCategories() {
        List<String[]> categories = List.of(
                new String[]{"Hatchback", "Compact and fuel-efficient city cars"},
                new String[]{"Sedan", "Comfortable executive and family sedans"},
                new String[]{"SUV", "Spacious sport utility vehicles for all terrains"},
                new String[]{"Luxury", "Premium chauffeur-grade and executive vehicles"},
                new String[]{"MUV", "Multi-utility vehicles ideal for group travel"}
        );
        for (String[] c : categories) {
            VehicleCategory cat = new VehicleCategory();
            cat.setName(c[0]);
            cat.setDescription(c[1]);
            categoryRepository.save(cat);
        }
    }

    private void seedVehicles() {
        List<Vehicle> demoVehicles = List.of(
                createVehicle("Maruti Suzuki Swift", "Maruti Suzuki", "Swift ZXi", "TS-09-AB-1001", "Hatchback",
                        "Petrol", "Manual", 5, 2024, "Pearl White", new BigDecimal("1800.00"),
                        "Demo Data: Agile city hatchback with responsive steering, touchscreen infotainment, and low fuel consumption.",
                        "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1000&q=80", 12400),
                createVehicle("Hyundai i20 N Line", "Hyundai", "i20", "TS-09-AB-1002", "Hatchback",
                        "Petrol", "Automatic", 5, 2024, "Titan Grey", new BigDecimal("2200.00"),
                        "Demo Data: Modern automatic hatchback featuring digital cluster, cruise control, and crisp urban handling.",
                        "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80", 9800),
                createVehicle("Honda City ZX", "Honda", "City", "TS-09-CD-2001", "Sedan",
                        "Hybrid", "Automatic", 5, 2024, "Obsidian Blue", new BigDecimal("3200.00"),
                        "Demo Data: Refined executive sedan with spacious rear legroom, adaptive cruise control, and smooth hybrid drive.",
                        "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1000&q=80", 15200),
                createVehicle("Toyota Camry Hybrid", "Toyota", "Camry", "TS-09-CD-2002", "Sedan",
                        "Hybrid", "Automatic", 5, 2025, "Silver Metallic", new BigDecimal("4500.00"),
                        "Demo Data: Flagship mid-size hybrid sedan built for long highway journeys and business travel.",
                        "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=1000&q=80", 6400),
                createVehicle("Mahindra XUV700", "Mahindra", "XUV700 AX7", "TS-09-EF-3001", "SUV",
                        "Diesel", "Automatic", 7, 2024, "Midnight Black", new BigDecimal("4800.00"),
                        "Demo Data: Panoramic-sunroof 7-seater SUV with ADAS safety suite and commanding highway stability.",
                        "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1000&q=80", 18900),
                createVehicle("Toyota Innova Hycross", "Toyota", "Innova Hycross", "TS-09-GH-4001", "MUV",
                        "Hybrid", "Automatic", 7, 2025, "Super White", new BigDecimal("4600.00"),
                        "Demo Data: Spacious 7-passenger MUV with captain seats, ideal for airport transfers and family trips.",
                        "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1000&q=80", 11200),
                createVehicle("BMW 5 Series 530i", "BMW", "5 Series", "TS-09-LX-5001", "Luxury",
                        "Petrol", "Automatic", 5, 2025, "Carbon Black", new BigDecimal("8500.00"),
                        "Demo Data: Executive luxury sedan offering precision dynamics, leather interior, and ambient lighting.",
                        "https://images.unsplash.com/photo-1556189250-72ba954cfc2b?auto=format&fit=crop&w=1000&q=80", 5100),
                createVehicle("Mercedes-Benz GLC 300", "Mercedes-Benz", "GLC 300", "TS-09-LX-5002", "Luxury",
                        "Petrol", "Automatic", 5, 2025, "Graphite Grey", new BigDecimal("9200.00"),
                        "Demo Data: Luxury crossover SUV combining 4MATIC all-wheel traction with first-class cabin refinement.",
                        "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1000&q=80", 4300)
        );
        vehicleRepository.saveAll(demoVehicles);
    }

    private Vehicle createVehicle(String name, String brand, String model, String reg, String category,
                                  String fuel, String transmission, int seats, int year, String color,
                                  BigDecimal price, String desc, String imageUrl, int mileage) {
        Vehicle v = new Vehicle();
        v.setVehicleName(name);
        v.setBrand(brand);
        v.setModel(model);
        v.setRegistrationNumber(reg);
        v.setCategory(category);
        v.setFuelType(fuel);
        v.setTransmission(transmission);
        v.setSeatingCapacity(seats);
        v.setManufacturingYear(year);
        v.setColor(color);
        v.setDailyPrice(price);
        v.setDescription(desc);
        v.setImageUrl(imageUrl);
        v.setAvailabilityStatus(Vehicle.AvailabilityStatus.AVAILABLE);
        v.setCurrentMileage(mileage);
        return v;
    }
}
