package com.shop.luxe.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.shop.luxe.model.Product;

public interface ProductRepository extends JpaRepository<Product, Integer>{
    int countByCategory_Name(String category);
}
