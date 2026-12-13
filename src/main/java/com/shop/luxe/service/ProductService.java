package com.shop.luxe.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.shop.luxe.repository.ProductRepository;

@Service 
public class ProductService {
    @Autowired
    private ProductRepository productRepository;

    // 1. Get Category Prefix
    private String getCategoryPrefix(String category) {

        switch (category.trim().toLowerCase()) {

            case "beauty & cosmetics":
                return "COS";
            case "clothing":
                return "CLO";
            case "handbags":
                return "BAG";
            case "watches":
                return "WAT";
            case "jewelry":
                return "JEW";

            case "laptops & computers":
                return "LAP";
            case "mobile phones":
                return "MOB";
            case "headphones & audio":
                return "AUD";
            case "cameras":
                return "CAM";
            case "televisions":
                return "TEL";

            case "home & living":
                return "HOM";
            case "lighting":
                return "LIG";
            case "kitchen & dining":
                return "KIT";

            case "stationery":
                return "STA";
            case "books":
                return "BOO";
            case "writing supplies":
                return "WRI";

            default:
                throw new IllegalArgumentException(
                        "Invalid category: " + category);
        }
    }

    // 2. Generate SKU
    public String generateSku(String category) {

        String prefix = getCategoryPrefix(category);

        long count = productRepository.countByCategory_Name(category);

        return String.format("LUX-%s-%03d",
                prefix, count + 1);
    }

    
}
