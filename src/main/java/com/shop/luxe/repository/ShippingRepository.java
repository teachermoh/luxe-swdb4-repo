package com.shop.luxe.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.shop.luxe.model.Shipping;

public interface ShippingRepository extends JpaRepository<Shipping, Integer>{
    
}
