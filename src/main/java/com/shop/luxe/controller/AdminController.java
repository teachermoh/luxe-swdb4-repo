package com.shop.luxe.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
@Controller 
public class AdminController {
    @GetMapping ("/admin")
    public String getIndex(){
        return "admin/index";//means index.html under admin folder
    }
    @GetMapping ("/categories")
    public String getCategories(){
        return "admin/categories";
    }
    @GetMapping ("/customers")
    public String getCustomers(){
        return "admin/customers";
    }
    @GetMapping("/orders")
    public String getOrders(){
        return "admin/orders";
    }
    @GetMapping ("/products")
    public String getProducts(){
        return "admin/products";
    }
    @GetMapping ("/settings")
    public String getSettings(){
        return "admin/settings";
    }
}
