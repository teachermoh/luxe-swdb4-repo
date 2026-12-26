package com.shop.luxe.controller;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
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

    @PostMapping("/product/save")
    public String saveProduct(@ModelAttribute Product product,
            @RequestParam(value = "imageFile", required = false) MultipartFile imageFile) throws IOException {

        Product existingProduct = product.getId() != 0 ? productRepository.findById(product.getId()).orElse(null)
                : null;
        // SKU
        if (existingProduct == null) {
            // generate sku
            String sku = productService.generateSku(product.getCategory().getName());
            product.setSku(sku);
        } else {
            product.setSku(existingProduct.getSku());
        }

        // Keep old image when image file is empty
        if (imageFile.isEmpty() && existingProduct != null) {
            product.setImage(existingProduct.getImage());
        }

        // save product
        Product savedProduct = productRepository.save(product);

        // both update and add when image is not empty
        if (!imageFile.isEmpty()) {
            // create directory to save image
            String dir = "uploads/products/" + savedProduct.getId();
            Path uploadPath = Paths.get(dir);

            // check if the upload path already exists, if not will be created
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
            // delete previous image
            Files.list(uploadPath).forEach(path -> {
                try {
                    Files.delete(path);
                } catch (IOException e) {
                    e.printStackTrace();
                }
            });

            // file to string
            String imageName = imageFile.getOriginalFilename();

            //save product
            savedProduct.setImage(imageName);
            productRepository.save(savedProduct);

            // prepare path for file
            Path fileToPath = uploadPath.resolve(imageName);

            // copy binary image file to imageName
            Files.copy(imageFile.getInputStream(), fileToPath, StandardCopyOption.REPLACE_EXISTING);
        }

        return "redirect:/products";
    }

    //delete product by id
    @GetMapping("/product/delete/{id}")
    public String deleteProduct(@PathVariable Integer id){
        productRepository.deleteById(id);

        return "redirect:/products";
    }

    //view products by user
    @GetMapping({"/shop","/products.html"})
    public String viewShop(){
        return "user/products";//user/products.html
    }

    @GetMapping({"/product","/product.html"})
    public  String viewSingleProduct(@RequestParam Integer id, Model model){
        Product product=productRepository.findById(id).orElse(null);
        model.addAttribute("product", product);
        return "user/product";
    }
}
