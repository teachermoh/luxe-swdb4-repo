package com.shop.luxe.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
@Entity 
@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class Product {
    @Id 
    @GeneratedValue (strategy = GenerationType.IDENTITY)
    private  int id;
    private String name;
    private String sku;// stock keeping unit
    private String description;
    private double price;
    private int openingStock;
    private int currentStock;
    private String image;
    private String status;
    @ManyToOne 
    @JoinColumn (name = "category_id", nullable = false)
    private Category category;
}
