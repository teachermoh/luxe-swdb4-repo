package com.shop.luxe.controller;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.multipart.MultipartFile;

import com.shop.luxe.model.Product;
import com.shop.luxe.repository.ProductRepository;
import com.shop.luxe.service.ProductService;

@Controller
public class ProductController {
    @Autowired 
    private ProductService productService;

    @Autowired
    private ProductRepository productRepository;

    @GetMapping("/products")
    public String getProducts() {
        return "admin/products";
    }
    @PostMapping ("/product/save")
    public String saveProduct(@ModelAttribute Product product, 
        @RequestParam (value = "imageFile", required = false) MultipartFile imageFile) throws IOException{
        //file to string
        String imageName=imageFile.getOriginalFilename();
        product.setImage(imageName);

        //get sku
        String sku=productService.generateSku(product.getCategory().getName());
        product.setSku(sku);

        //save product
        Product savedProduct=productRepository.save(product);
        
        //create directory to save image
        String dir="uploads/products/"+savedProduct.getId();
        Path path=Paths.get(dir);

        //check if the upload path already exists, if not will be created
        if(!Files.exists(path)){
            Files.createDirectories(path);
        }

        //prepare path for file
        Path fileToPath=path.resolve(imageName);

        //copy binary image file to imageName
        Files.copy(imageFile.getInputStream(), fileToPath, StandardCopyOption.REPLACE_EXISTING);
        
        return "redirect:/products";
    }
}
