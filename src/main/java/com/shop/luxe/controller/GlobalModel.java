package com.shop.luxe.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ModelAttribute;

import com.shop.luxe.model.Category;
import com.shop.luxe.model.Product;
import com.shop.luxe.repository.CategoryRepository;
import com.shop.luxe.repository.ProductRepository;

@ControllerAdvice 
public class GlobalModel {
    @Autowired 
    private CategoryRepository categoryRepository;

    @Autowired 
    private ProductRepository productRepository;

    @ModelAttribute ("cList")
    public List<Category> getCategories(){
        return categoryRepository.findAll();
    }
    
    @ModelAttribute ("pList")
    public List<Product> getProducts(){
        return productRepository.findAll();
    }
}
