package com.driveease.vehicle.service;

import com.driveease.vehicle.entity.VehicleCategory;
import com.driveease.vehicle.exception.ApiException;
import com.driveease.vehicle.repository.VehicleCategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CategoryService {

    private final VehicleCategoryRepository categoryRepository;

    public CategoryService(VehicleCategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<VehicleCategory> getAllCategories() {
        return categoryRepository.findAll();
    }

    @Transactional
    public VehicleCategory addCategory(String name, String description) {
        if (name == null || name.isBlank()) {
            throw new ApiException(400, "Category name is required.");
        }
        if (categoryRepository.existsByNameIgnoreCase(name.trim())) {
            throw new ApiException(409, "Category already exists.");
        }
        VehicleCategory cat = new VehicleCategory();
        cat.setName(name.trim());
        cat.setDescription(description != null ? description.trim() : "");
        return categoryRepository.save(cat);
    }

    @Transactional
    public void deleteCategory(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new ApiException(404, "Category not found.");
        }
        categoryRepository.deleteById(id);
    }
}
