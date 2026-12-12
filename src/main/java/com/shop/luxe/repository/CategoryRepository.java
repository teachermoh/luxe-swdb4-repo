package com.shop.luxe.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.shop.luxe.model.Category;

public interface CategoryRepository extends JpaRepository<Category,Integer>{
    
}
