package com.shop.luxe.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;

import com.shop.luxe.model.Category;
import com.shop.luxe.repository.CategoryRepository;

@Controller
public class CategoryController {
    @Autowired
    private CategoryRepository categoryRepository;

    @GetMapping("/categories")
<<<<<<< HEAD
    public String getCategories() {
=======
    public String getCategories(Model model) {
        List<Category> cList = categoryRepository.findAll();// select * from category
        model.addAttribute("cList", cList);
>>>>>>> 0186828 (feat: complete edit and delete category)
        return "admin/categories";
    }

    @PostMapping("/category/save")
    public String addCategory(@ModelAttribute Category category) {
        Category existingCategory = category.getId() != 0 ? categoryRepository.findById(category.getId()).orElse(null)
                : null;

        //add new
        if(existingCategory==null){
            categoryRepository.save(category);// insert into
        }
        //edit existing
        else{
            existingCategory.setName(category.getName());
            existingCategory.setSlug(category.getSlug());
            existingCategory.setIcon(category.getIcon());
            existingCategory.setDescription(category.getDescription());
            categoryRepository.save(existingCategory);
        }
        
        return "redirect:/categories";
    }

    @GetMapping("/category/delete/{id}")
    public String deleteCategory(@PathVariable Integer id){
        categoryRepository.deleteById(id);

        return "redirect:/categories";
    }

}
